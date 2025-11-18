export type MessageType = 'text' | 'image' | 'file' | 'system';
export type ConversationType = 'direct' | 'group';
export type ConversationStatus = 'active' | 'archived' | 'deleted';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | 'parent' | 'regOperator' | 'staff';
  photoURL?: string;
  schoolId: string;
  classId?: string;
  className?: string;
  lastSeen?: Date;
  isOnline?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderPhotoURL?: string;
  type: MessageType;
  content: string;
  fileURL?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: {
    messageId: string;
    content: string;
    senderName: string;
  };
  reactions?: {
    [userId: string]: string; // emoji
  };
  readBy: string[]; // Array of user IDs who have read the message
  editedAt?: Date;
  deletedAt?: Date;
  isDeleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string; // For group chats
  photoURL?: string; // For group chats
  description?: string;
  participants: string[]; // Array of user IDs
  participantsData?: User[]; // Populated user data
  createdBy: string;
  admins: string[]; // Users who can manage the group
  lastMessage?: {
    content: string;
    senderId: string;
    senderName: string;
    timestamp: Date;
    type: MessageType;
  };
  unreadCount?: { [userId: string]: number };
  status: ConversationStatus;
  schoolId: string;
  classId?: string; // If it's a class group
  isPinned?: { [userId: string]: boolean };
  isMuted?: { [userId: string]: boolean };
  typingUsers?: string[]; // User IDs currently typing
  createdAt: Date;
  updatedAt: Date;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

export interface CreateConversationDTO {
  type: ConversationType;
  name?: string;
  description?: string;
  participants: string[];
  classId?: string;
  photoURL?: string;
}

export interface SendMessageDTO {
  conversationId: string;
  type: MessageType;
  content: string;
  fileURL?: string;
  fileName?: string;
  fileSize?: number;
  replyTo?: {
    messageId: string;
    content: string;
    senderName: string;
  };
}

export interface UpdateConversationDTO {
  name?: string;
  description?: string;
  photoURL?: string;
  participants?: string[];
  admins?: string[];
}

export interface MessageReaction {
  messageId: string;
  userId: string;
  emoji: string;
}

export interface ConversationFilter {
  type?: ConversationType;
  status?: ConversationStatus;
  searchQuery?: string;
  classId?: string;
}
