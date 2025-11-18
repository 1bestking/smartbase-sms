import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../config/firebase';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Extend Express Request to include user data
declare global {
  namespace Express {
    interface Request {
      user?: {
        uid: string;
        email?: string;
        role?: string;
        schoolId?: string;
      };
    }
  }
}

// Verify JWT token
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'No token provided'
      });
      return;
    }

    const token = authHeader.split('Bearer ')[1];
    
    try {
      // Verify JWT token
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // Fetch user from Firestore to get latest data
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      
      if (!userDoc.exists) {
        res.status(401).json({
          success: false,
          message: 'User not found'
        });
        return;
      }
      
      const userData = userDoc.data();
      
      // Check if user is blocked
      if (userData?.status === 'blocked') {
        res.status(403).json({
          success: false,
          message: 'Account has been blocked'
        });
        return;
      }
      
      req.user = {
        uid: decoded.uid,
        email: userData?.email,
        role: userData?.role,
        schoolId: userData?.schoolId
      };
      
      next();
    } catch (error) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
      return;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Check if user is admin
export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Not authenticated'
    });
    return;
  }

  if (req.user.role !== 'admin' && req.user.role !== 'super-admin') {
    res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
    return;
  }

  next();
};

// Check if user belongs to the school
export const requireSchoolAccess = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Not authenticated'
    });
    return;
  }

  const { schoolId } = req.params;
  
  // Super admin can access any school
  if (req.user.role === 'super-admin') {
    next();
    return;
  }

  // Check if user's school matches requested school
  if (req.user.schoolId !== schoolId) {
    res.status(403).json({
      success: false,
      message: 'Access denied to this school'
    });
    return;
  }

  next();
};

// Check if user is super admin
export const requireSuperAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Not authenticated'
    });
    return;
  }

  if (req.user.role !== 'super-admin') {
    res.status(403).json({
      success: false,
      message: 'Super admin access required'
    });
    return;
  }

  next();
};

// Check if user is admin or registration operator
export const requireAdminOrRegistrar = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Not authenticated'
    });
    return;
  }

  const allowedRoles = ['admin', 'registration-operator', 'super-admin'];
  if (!allowedRoles.includes(req.user.role || '')) {
    res.status(403).json({
      success: false,
      message: 'Admin or registration operator access required'
    });
    return;
  }

  next();
};

// Combined middleware: authenticate, admin, and school access
export const requireAdminSchoolAccess = [
  authenticateToken,
  requireAdmin,
  requireSchoolAccess
];
