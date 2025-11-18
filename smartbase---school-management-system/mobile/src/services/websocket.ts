let ws: WebSocket | null = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;

type MessageHandler = (data: any) => void;

const messageHandlers: Map<string, Set<MessageHandler>> = new Map();

export const initializeWebSocket = (token: string) => {
  const WS_URL = `ws://192.168.15.213:5000/ws?token=${token}`; // Your computer's IP address

  ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    console.log('WebSocket connected');
    reconnectAttempts = 0;
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log('WebSocket message:', data.type);

      // Call all registered handlers for this message type
      const handlers = messageHandlers.get(data.type);
      if (handlers) {
        handlers.forEach(handler => handler(data.payload));
      }

      // Call wildcard handlers
      const wildcardHandlers = messageHandlers.get('*');
      if (wildcardHandlers) {
        wildcardHandlers.forEach(handler => handler(data));
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
    
    // Attempt to reconnect
    if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
      reconnectAttempts++;
      console.log(`Reconnecting... Attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}`);
      setTimeout(() => initializeWebSocket(token), RECONNECT_DELAY);
    }
  };

  return ws;
};

export const sendMessage = (type: string, payload: any) => {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type, payload }));
  } else {
    console.error('WebSocket not connected');
  }
};

export const subscribe = (channels: string[]) => {
  sendMessage('subscribe', { channels });
};

export const onMessage = (type: string, handler: MessageHandler) => {
  if (!messageHandlers.has(type)) {
    messageHandlers.set(type, new Set());
  }
  messageHandlers.get(type)?.add(handler);

  // Return unsubscribe function
  return () => {
    messageHandlers.get(type)?.delete(handler);
  };
};

export const closeWebSocket = () => {
  if (ws) {
    ws.close();
    ws = null;
  }
  messageHandlers.clear();
};

// Convenience functions for specific message types
export const onNotification = (handler: MessageHandler) => onMessage('notification', handler);
export const onAttendanceUpdate = (handler: MessageHandler) => onMessage('attendance_update', handler);
export const onGradeUpdate = (handler: MessageHandler) => onMessage('grade_update', handler);
export const onEmergencyAlert = (handler: MessageHandler) => onMessage('emergency_alert', handler);
export const onChatMessage = (handler: MessageHandler) => onMessage('chat_message', handler);
