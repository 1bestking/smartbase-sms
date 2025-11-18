import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createClient } from 'redis';

// Redis client for session management
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.connect().catch(console.error);

interface TokenPayload {
  userId: string;
  schoolId: string;
  role: string;
  email: string;
  sessionId: string;
}

interface AuthRequest extends Request {
  user?: TokenPayload;
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret';
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days

// Generate access and refresh tokens
export const generateTokens = (payload: Omit<TokenPayload, 'sessionId'>) => {
  const sessionId = `session:${payload.userId}:${Date.now()}`;
  
  const accessToken = jwt.sign(
    { ...payload, sessionId },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { ...payload, sessionId },
    JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  // Store session in Redis
  redisClient.setEx(
    sessionId,
    7 * 24 * 60 * 60, // 7 days in seconds
    JSON.stringify({ ...payload, createdAt: Date.now() })
  );

  return { accessToken, refreshToken, sessionId };
};

// Verify and refresh access token
export const verifyToken = (token: string): TokenPayload | null => {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
};

// Refresh token endpoint logic
export const refreshAccessToken = async (refreshToken: string) => {
  try {
    const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as TokenPayload;
    
    // Check if session exists in Redis
    const session = await redisClient.get(payload.sessionId);
    if (!session) {
      throw new Error('Session expired or invalid');
    }

    // Generate new access token
    const { sessionId, ...userPayload } = payload;
    const newAccessToken = jwt.sign(
      { ...userPayload, sessionId },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    return { accessToken: newAccessToken };
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

// Middleware: Authenticate request
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);

    if (!payload) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    // Verify session exists in Redis
    const session = await redisClient.get(payload.sessionId);
    if (!session) {
      return res.status(401).json({ success: false, message: 'Session expired' });
    }

    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
};

// Middleware: Authorize by role
export const authorize = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Forbidden: Insufficient permissions' 
      });
    }

    next();
  };
};

// Logout: Invalidate session
export const logout = async (sessionId: string) => {
  await redisClient.del(sessionId);
};

// Revoke all sessions for a user
export const revokeAllSessions = async (userId: string) => {
  const keys = await redisClient.keys(`session:${userId}:*`);
  if (keys.length > 0) {
    await redisClient.del(keys);
  }
};

export { AuthRequest };
