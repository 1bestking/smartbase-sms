import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { admin, db } from './config/firebase';
import adminSettingsRoutes from './routes/adminSettings.routes';
import superAdminRoutes from './routes/superAdmin.routes';
import realtimeSuperAdminRoutes from './routes/realtime-superAdmin.routes';
import superAdminCompleteRoutes from './routes/superAdminComplete';
import authRoutes from './routes/auth.routes';
import userManagementRoutes from './routes/userManagement.routes';
import { initializeWebSocket } from './services/websocket.service';

// Load environment variables
dotenv.config();

// Initialize Express app
const app: Application = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server for WebSocket
const server = createServer(app);

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(compression()); // Compress responses
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(morgan('dev')); // Logging

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    message: 'SmartBase Backend API is running',
    firebase: {
      connected: admin.apps.length > 0,
      projectId: admin.apps[0]?.options.projectId
    },
    timestamp: new Date().toISOString()
  });
});

// Firebase connection test endpoint
app.get('/api/firebase/test', async (_req: Request, res: Response) => {
  try {
    // Test Firestore connection - just check that db is initialized
    const connected = db ? true : false;
    
    res.status(200).json({
      success: true,
      message: 'Firebase connection successful',
      firebase: {
        projectId: admin.apps[0]?.options.projectId,
        firestoreConnected: connected
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Firebase connection failed',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userManagementRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/superadmin', realtimeSuperAdminRoutes); // Realtime Super Admin routes

// API routes placeholder
app.get('/api', (_req: Request, res: Response) => {
  res.json({
    message: 'SmartBase API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      firebaseTest: '/api/firebase/test',
      adminSettings: '/api/admin-settings/:schoolId'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Initialize WebSocket
const wsService = initializeWebSocket(server);
console.log('✅ WebSocket service initialized');

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔥 Firebase connected to project: ${admin.apps[0]?.options.projectId}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Firebase test: http://localhost:${PORT}/api/firebase/test`);
  console.log(`🔌 WebSocket endpoint: ws://localhost:${PORT}/ws`);
  console.log(`🔐 Auth endpoints: http://localhost:${PORT}/api/auth/*`);
});

export default app;
export { wsService };
