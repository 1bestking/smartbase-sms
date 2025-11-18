import WebSocket, { WebSocketServer } from 'ws';
import { Server } from 'http';
import jwt from 'jsonwebtoken';
import { db } from '../config/firebase';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  role?: string;
  schoolId?: string;
  isAlive?: boolean;
}

interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp?: string;
}

export class WebSocketService {
  private wss: WebSocketServer;
  private clients: Map<string, Set<AuthenticatedWebSocket>> = new Map();
  private schoolClients: Map<string, Set<AuthenticatedWebSocket>> = new Map();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.initialize();
  }

  private initialize(): void {
    console.log('WebSocket server initialized');

    this.wss.on('connection', (ws: AuthenticatedWebSocket, req) => {
      console.log('New WebSocket connection attempt');

      // Extract token from query or headers
      const url = new URL(req.url || '', `http://${req.headers.host}`);
      const token = url.searchParams.get('token') || req.headers['sec-websocket-protocol'];

      if (!token) {
        ws.send(JSON.stringify({ type: 'error', payload: { message: 'Authentication required' } }));
        ws.close();
        return;
      }

      // Verify token
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        ws.userId = decoded.uid;
        ws.role = decoded.role;
        ws.schoolId = decoded.schoolId;
        ws.isAlive = true;

        // Store client by userId
        if (!this.clients.has(ws.userId)) {
          this.clients.set(ws.userId, new Set());
        }
        this.clients.get(ws.userId)?.add(ws);

        // Store client by schoolId
        if (ws.schoolId) {
          if (!this.schoolClients.has(ws.schoolId)) {
            this.schoolClients.set(ws.schoolId, new Set());
          }
          this.schoolClients.get(ws.schoolId)?.add(ws);
        }

        console.log(`User ${ws.userId} (${ws.role}) connected from school ${ws.schoolId}`);

        // Send welcome message
        ws.send(JSON.stringify({
          type: 'connected',
          payload: {
            message: 'Connected to SmartBase WebSocket',
            userId: ws.userId,
            role: ws.role
          }
        }));

        // Handle messages
        ws.on('message', (message: string) => {
          this.handleMessage(ws, message);
        });

        // Handle pong
        ws.on('pong', () => {
          ws.isAlive = true;
        });

        // Handle disconnection
        ws.on('close', () => {
          this.handleDisconnect(ws);
        });

        // Handle errors
        ws.on('error', (error) => {
          console.error('WebSocket error:', error);
          this.handleDisconnect(ws);
        });

      } catch (error) {
        console.error('Token verification failed:', error);
        ws.send(JSON.stringify({ type: 'error', payload: { message: 'Invalid token' } }));
        ws.close();
      }
    });

    // Heartbeat to detect dead connections
    setInterval(() => {
      this.wss.clients.forEach((ws: AuthenticatedWebSocket) => {
        if (ws.isAlive === false) {
          this.handleDisconnect(ws);
          return ws.terminate();
        }
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000); // Every 30 seconds
  }

  private handleMessage(ws: AuthenticatedWebSocket, message: string): void {
    try {
      const data: WebSocketMessage = JSON.parse(message.toString());
      console.log(`Message from ${ws.userId}:`, data.type);

      switch (data.type) {
        case 'ping':
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
          break;

        case 'attendance_update':
          this.handleAttendanceUpdate(ws, data.payload);
          break;

        case 'chat_message':
          this.handleChatMessage(ws, data.payload);
          break;

        case 'typing':
          this.handleTyping(ws, data.payload);
          break;

        case 'subscribe':
          this.handleSubscribe(ws, data.payload);
          break;

        default:
          console.log('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Error handling message:', error);
      ws.send(JSON.stringify({ type: 'error', payload: { message: 'Invalid message format' } }));
    }
  }

  private handleAttendanceUpdate(ws: AuthenticatedWebSocket, payload: any): void {
    // Broadcast attendance update to school administrators and teachers
    if (ws.schoolId) {
      this.broadcastToSchool(ws.schoolId, {
        type: 'attendance_update',
        payload,
        timestamp: new Date().toISOString()
      }, ['admin', 'teacher']);
    }
  }

  private handleChatMessage(ws: AuthenticatedWebSocket, payload: any): void {
    const { recipientId, message, conversationId } = payload;

    // Store message in database
    db.collection('messages').add({
      senderId: ws.userId,
      recipientId,
      conversationId,
      message,
      read: false,
      timestamp: new Date()
    }).catch(error => console.error('Error storing message:', error));

    // Send to recipient if online
    this.sendToUser(recipientId, {
      type: 'chat_message',
      payload: {
        senderId: ws.userId,
        message,
        conversationId,
        timestamp: new Date().toISOString()
      }
    });

    // Send confirmation to sender
    ws.send(JSON.stringify({
      type: 'message_sent',
      payload: { conversationId, timestamp: new Date().toISOString() }
    }));
  }

  private handleTyping(ws: AuthenticatedWebSocket, payload: any): void {
    const { recipientId, conversationId, isTyping } = payload;

    this.sendToUser(recipientId, {
      type: 'typing',
      payload: {
        senderId: ws.userId,
        conversationId,
        isTyping
      }
    });
  }

  private handleSubscribe(ws: AuthenticatedWebSocket, payload: any): void {
    const { channels } = payload;
    console.log(`User ${ws.userId} subscribed to channels:`, channels);
    
    ws.send(JSON.stringify({
      type: 'subscribed',
      payload: { channels, timestamp: new Date().toISOString() }
    }));
  }

  private handleDisconnect(ws: AuthenticatedWebSocket): void {
    if (ws.userId) {
      console.log(`User ${ws.userId} disconnected`);
      
      // Remove from clients map
      const userClients = this.clients.get(ws.userId);
      if (userClients) {
        userClients.delete(ws);
        if (userClients.size === 0) {
          this.clients.delete(ws.userId);
        }
      }

      // Remove from school clients map
      if (ws.schoolId) {
        const schoolClients = this.schoolClients.get(ws.schoolId);
        if (schoolClients) {
          schoolClients.delete(ws);
          if (schoolClients.size === 0) {
            this.schoolClients.delete(ws.schoolId);
          }
        }
      }
    }
  }

  // Public methods for broadcasting

  /**
   * Send message to specific user
   */
  public sendToUser(userId: string, message: WebSocketMessage): void {
    const userClients = this.clients.get(userId);
    if (userClients) {
      const messageStr = JSON.stringify(message);
      userClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(messageStr);
        }
      });
    }
  }

  /**
   * Broadcast to all users in a school
   */
  public broadcastToSchool(schoolId: string, message: WebSocketMessage, roles?: string[]): void {
    const schoolClients = this.schoolClients.get(schoolId);
    if (schoolClients) {
      const messageStr = JSON.stringify(message);
      schoolClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          if (!roles || roles.includes(client.role || '')) {
            client.send(messageStr);
          }
        }
      });
    }
  }

  /**
   * Broadcast to all connected clients
   */
  public broadcastToAll(message: WebSocketMessage): void {
    const messageStr = JSON.stringify(message);
    this.wss.clients.forEach((client: AuthenticatedWebSocket) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  /**
   * Send notification to user
   */
  public sendNotification(userId: string, notification: any): void {
    this.sendToUser(userId, {
      type: 'notification',
      payload: notification,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Broadcast attendance update
   */
  public broadcastAttendanceUpdate(schoolId: string, attendanceData: any): void {
    this.broadcastToSchool(schoolId, {
      type: 'attendance_update',
      payload: attendanceData,
      timestamp: new Date().toISOString()
    }, ['admin', 'teacher']);
  }

  /**
   * Broadcast grade update
   */
  public broadcastGradeUpdate(schoolId: string, studentId: string, gradeData: any): void {
    // Send to student
    this.sendToUser(studentId, {
      type: 'grade_update',
      payload: gradeData,
      timestamp: new Date().toISOString()
    });

    // Send to teachers and admins
    this.broadcastToSchool(schoolId, {
      type: 'grade_update',
      payload: { ...gradeData, studentId },
      timestamp: new Date().toISOString()
    }, ['admin', 'teacher']);
  }

  /**
   * Send emergency alert
   */
  public sendEmergencyAlert(schoolId: string, alert: any): void {
    this.broadcastToSchool(schoolId, {
      type: 'emergency_alert',
      payload: alert,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get connected users count
   */
  public getConnectedUsersCount(): number {
    return this.clients.size;
  }

  /**
   * Get school connected users count
   */
  public getSchoolConnectedUsersCount(schoolId: string): number {
    return this.schoolClients.get(schoolId)?.size || 0;
  }

  /**
   * Check if user is online
   */
  public isUserOnline(userId: string): boolean {
    const userClients = this.clients.get(userId);
    return userClients ? userClients.size > 0 : false;
  }
}

// Export singleton instance (will be initialized with server)
let websocketService: WebSocketService;

export const initializeWebSocket = (server: Server): WebSocketService => {
  websocketService = new WebSocketService(server);
  return websocketService;
};

export const getWebSocketService = (): WebSocketService => {
  if (!websocketService) {
    throw new Error('WebSocket service not initialized');
  }
  return websocketService;
};
