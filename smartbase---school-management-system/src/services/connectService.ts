import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  writeBatch,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import {
  Conversation,
  Message,
  CreateConversationDTO,
  SendMessageDTO,
  UpdateConversationDTO,
  User,
  TypingIndicator,
  ConversationFilter,
} from '../types/connect';

// Collection references
const CONVERSATIONS_COLLECTION = 'conversations';
const MESSAGES_COLLECTION = 'messages';
const USERS_COLLECTION = 'users';
const TYPING_COLLECTION = 'typing';
const CLASSES_COLLECTION = 'classes';

// Helper to convert Firestore timestamp to Date
const timestampToDate = (timestamp: any): Date => {
  if (timestamp?.toDate) {
    return timestamp.toDate();
  }
  if (timestamp instanceof Date) {
    return timestamp;
  }
  return new Date(timestamp);
};

// ====================
// USER OPERATIONS
// ====================

export const searchUsers = async (
  schoolId: string,
  searchQuery: string,
  currentUserId: string,
  roleFilter?: string[]
): Promise<User[]> => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    
    // Build query - only filter by schoolId to get all users
    let q = query(
      usersRef,
      where('schoolId', '==', schoolId)
    );

    const snapshot = await getDocs(q);
    console.log(`Found ${snapshot.docs.length} total users in school ${schoolId}`);
    
    // Map documents to User objects
    const users = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        // Handle both firstName/lastName and name field formats
        const userName = data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim();
        
        return {
          id: doc.id,
          name: userName,
          email: data.email || '',
          role: data.role || 'student',
          schoolId: data.schoolId,
          photoURL: data.photoURL || data.avatar,
          classId: data.classId,
          className: data.className || data.class,
          lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
          isOnline: data.isOnline,
        } as User;
      })
      .filter((user) => {
        // Exclude current user
        if (user.id === currentUserId) return false;
        
        // Must have name and email
        if (!user.name || !user.email) return false;
        
        return true;
      });

    console.log(`After filtering out current user: ${users.length} users`);

    // Apply client-side filters
    const filtered = users.filter((user) => {
      // Search query filter
      const searchLower = searchQuery.toLowerCase().trim();
      const matchesSearch = !searchLower ||
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        (user.className && user.className.toLowerCase().includes(searchLower));
      
      // Role filter
      const matchesRole = !roleFilter || roleFilter.length === 0 || roleFilter.includes(user.role);
      
      return matchesSearch && matchesRole;
    });

    console.log(`After search and role filters: ${filtered.length} users`);
    
    // Sort by name
    filtered.sort((a, b) => a.name.localeCompare(b.name));

    return filtered;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

export const getUsersByClass = async (
  schoolId: string,
  classId: string
): Promise<User[]> => {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const q = query(
      usersRef,
      where('schoolId', '==', schoolId),
      where('classId', '==', classId)
    );

    const snapshot = await getDocs(q);
    const users = snapshot.docs.map((doc) => {
      const data = doc.data();
      const userName = data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim();
      
      return {
        id: doc.id,
        name: userName,
        email: data.email || '',
        role: data.role || 'student',
        schoolId: data.schoolId,
        photoURL: data.photoURL || data.avatar,
        classId: data.classId,
        className: data.className || data.class,
        lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
        isOnline: data.isOnline,
      } as User;
    });
    
    console.log(`Found ${users.length} users in class ${classId}`);
    return users;
  } catch (error) {
    console.error('Error fetching users by class:', error);
    return [];
  }
};

export const getUsersById = async (userIds: string[]): Promise<User[]> => {
  if (userIds.length === 0) return [];

  const userPromises = userIds.map(async (userId) => {
    const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      const userName = data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim();
      
      return {
        id: userDoc.id,
        name: userName,
        email: data.email || '',
        role: data.role || 'student',
        schoolId: data.schoolId,
        photoURL: data.photoURL || data.avatar,
        classId: data.classId,
        className: data.className || data.class,
        lastSeen: data.lastSeen ? timestampToDate(data.lastSeen) : undefined,
        isOnline: data.isOnline,
      } as User;
    }
    return null;
  });

  const users = await Promise.all(userPromises);
  return users.filter((user): user is User => user !== null);
};

export const getClasses = async (schoolId: string): Promise<any[]> => {
  try {
    const classesRef = collection(db, CLASSES_COLLECTION);
    const q = query(
      classesRef,
      where('schoolId', '==', schoolId)
    );

    const snapshot = await getDocs(q);
    const classes = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    console.log(`Found ${classes.length} classes in school ${schoolId}`);
    return classes;
  } catch (error) {
    console.error('Error fetching classes:', error);
    return [];
  }
};

// ====================
// CONVERSATION OPERATIONS
// ====================

export const createConversation = async (
  data: CreateConversationDTO,
  createdBy: string,
  schoolId: string
): Promise<string> => {
  // Check if direct conversation already exists
  if (data.type === 'direct' && data.participants.length === 2) {
    const existingConvo = await findDirectConversation(
      data.participants[0],
      data.participants[1]
    );
    if (existingConvo) {
      return existingConvo.id;
    }
  }

  const conversationData = {
    type: data.type,
    name: data.name || null,
    description: data.description || null,
    photoURL: data.photoURL || null,
    participants: data.participants,
    createdBy,
    admins: [createdBy],
    schoolId,
    classId: data.classId || null,
    status: 'active',
    unreadCount: data.participants.reduce((acc, userId) => {
      acc[userId] = 0;
      return acc;
    }, {} as any),
    isPinned: {},
    isMuted: {},
    typingUsers: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(
    collection(db, CONVERSATIONS_COLLECTION),
    conversationData
  );
  return docRef.id;
};

const findDirectConversation = async (
  user1Id: string,
  user2Id: string
): Promise<Conversation | null> => {
  const conversationsRef = collection(db, CONVERSATIONS_COLLECTION);
  const q = query(
    conversationsRef,
    where('type', '==', 'direct'),
    where('participants', 'array-contains', user1Id)
  );

  const snapshot = await getDocs(q);
  const conversation = snapshot.docs.find((doc) => {
    const data = doc.data();
    return data.participants.includes(user2Id);
  });

  if (conversation) {
    const data = conversation.data();
    return {
      id: conversation.id,
      ...data,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
    } as Conversation;
  }

  return null;
};

export const getConversations = async (
  userId: string,
  schoolId: string,
  filters?: ConversationFilter
): Promise<Conversation[]> => {
  const conversationsRef = collection(db, CONVERSATIONS_COLLECTION);
  let q = query(
    conversationsRef,
    where('participants', 'array-contains', userId),
    where('schoolId', '==', schoolId),
    orderBy('updatedAt', 'desc')
  );

  const snapshot = await getDocs(q);
  let conversations = snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
      lastMessage: data.lastMessage
        ? {
            ...data.lastMessage,
            timestamp: timestampToDate(data.lastMessage.timestamp),
          }
        : undefined,
    } as Conversation;
  });

  // Apply filters
  if (filters) {
    if (filters.type) {
      conversations = conversations.filter((c) => c.type === filters.type);
    }
    if (filters.status) {
      conversations = conversations.filter((c) => c.status === filters.status);
    }
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      conversations = conversations.filter(
        (c) =>
          c.name?.toLowerCase().includes(query) ||
          c.description?.toLowerCase().includes(query)
      );
    }
  }

  return conversations;
};

export const subscribeToConversations = (
  userId: string,
  schoolId: string,
  callback: (conversations: Conversation[]) => void
): (() => void) => {
  const conversationsRef = collection(db, CONVERSATIONS_COLLECTION);
  const q = query(
    conversationsRef,
    where('participants', 'array-contains', userId),
    where('schoolId', '==', schoolId),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      try {
        const conversations = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
            lastMessage: data.lastMessage
              ? {
                  ...data.lastMessage,
                  timestamp: timestampToDate(data.lastMessage.timestamp),
                }
              : undefined,
          } as Conversation;
        });
        callback(conversations);
      } catch (error) {
        console.error('Error processing conversations snapshot:', error);
        callback([]);
      }
    },
    (error) => {
      console.error('Error subscribing to conversations:', error);
      callback([]);
    }
  );
};

export const updateConversation = async (
  conversationId: string,
  updates: UpdateConversationDTO
): Promise<void> => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  await updateDoc(conversationRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

export const addParticipants = async (
  conversationId: string,
  userIds: string[]
): Promise<void> => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  const batch = writeBatch(db);

  batch.update(conversationRef, {
    participants: arrayUnion(...userIds),
    updatedAt: serverTimestamp(),
  });

  // Initialize unread count for new participants
  userIds.forEach((userId) => {
    batch.update(conversationRef, {
      [`unreadCount.${userId}`]: 0,
    });
  });

  await batch.commit();
};

export const removeParticipant = async (
  conversationId: string,
  userId: string
): Promise<void> => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  await updateDoc(conversationRef, {
    participants: arrayRemove(userId),
    admins: arrayRemove(userId),
    updatedAt: serverTimestamp(),
  });
};

export const deleteConversation = async (
  conversationId: string
): Promise<void> => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  await updateDoc(conversationRef, {
    status: 'deleted',
    updatedAt: serverTimestamp(),
  });
};

// ====================
// MESSAGE OPERATIONS
// ====================

export const sendMessage = async (
  data: SendMessageDTO,
  senderId: string,
  senderName: string,
  senderPhotoURL?: string
): Promise<string> => {
  const messageData = {
    conversationId: data.conversationId,
    senderId,
    senderName,
    senderPhotoURL: senderPhotoURL || null,
    type: data.type,
    content: data.content,
    fileURL: data.fileURL || null,
    fileName: data.fileName || null,
    fileSize: data.fileSize || null,
    replyTo: data.replyTo || null,
    reactions: {},
    readBy: [senderId],
    isDeleted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Add message
  const messageRef = await addDoc(
    collection(db, MESSAGES_COLLECTION),
    messageData
  );

  // Update conversation's last message and unread counts
  const conversationRef = doc(
    db,
    CONVERSATIONS_COLLECTION,
    data.conversationId
  );
  const conversationDoc = await getDoc(conversationRef);
  const conversationData = conversationDoc.data();

  if (conversationData) {
    const updateData: any = {
      lastMessage: {
        content: data.content,
        senderId,
        senderName,
        timestamp: serverTimestamp(),
        type: data.type,
      },
      updatedAt: serverTimestamp(),
    };

    // Increment unread count for all participants except sender
    conversationData.participants.forEach((participantId: string) => {
      if (participantId !== senderId) {
        updateData[`unreadCount.${participantId}`] = increment(1);
      }
    });

    await updateDoc(conversationRef, updateData);
  }

  return messageRef.id;
};

export const getMessages = async (
  conversationId: string,
  limitCount: number = 50,
  lastDoc?: QueryDocumentSnapshot<DocumentData>
): Promise<{ messages: Message[]; lastDoc: QueryDocumentSnapshot<DocumentData> | null }> => {
  const messagesRef = collection(db, MESSAGES_COLLECTION);
  let q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  if (lastDoc) {
    q = query(q, startAfter(lastDoc));
  }

  const snapshot = await getDocs(q);
  const messages = snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: timestampToDate(data.createdAt),
      updatedAt: timestampToDate(data.updatedAt),
      editedAt: data.editedAt ? timestampToDate(data.editedAt) : undefined,
      deletedAt: data.deletedAt ? timestampToDate(data.deletedAt) : undefined,
    } as Message;
  });

  return {
    messages: messages.reverse(),
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
  };
};

export const subscribeToMessages = (
  conversationId: string,
  callback: (messages: Message[]) => void,
  limitCount: number = 50
): (() => void) => {
  const messagesRef = collection(db, MESSAGES_COLLECTION);
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      try {
        const messages = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: timestampToDate(data.createdAt),
            updatedAt: timestampToDate(data.updatedAt),
            editedAt: data.editedAt ? timestampToDate(data.editedAt) : undefined,
            deletedAt: data.deletedAt ? timestampToDate(data.deletedAt) : undefined,
          } as Message;
        });
        callback(messages.reverse());
      } catch (error) {
        console.error('Error processing messages snapshot:', error);
        callback([]);
      }
    },
    (error) => {
      console.error('Error subscribing to messages:', error);
      callback([]);
    }
  );
};

export const markMessagesAsRead = async (
  conversationId: string,
  userId: string
): Promise<void> => {
  // Reset unread count for this user
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  await updateDoc(conversationRef, {
    [`unreadCount.${userId}`]: 0,
  });

  // Mark messages as read
  const messagesRef = collection(db, MESSAGES_COLLECTION);
  const q = query(
    messagesRef,
    where('conversationId', '==', conversationId)
  );
  
  const snapshot = await getDocs(q);
  const batch = writeBatch(db);

  snapshot.docs.forEach((doc) => {
    const data = doc.data();
    if (!data.readBy.includes(userId)) {
      batch.update(doc.ref, {
        readBy: arrayUnion(userId),
      });
    }
  });

  await batch.commit();
};

export const editMessage = async (
  messageId: string,
  newContent: string
): Promise<void> => {
  const messageRef = doc(db, MESSAGES_COLLECTION, messageId);
  await updateDoc(messageRef, {
    content: newContent,
    editedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteMessage = async (messageId: string): Promise<void> => {
  const messageRef = doc(db, MESSAGES_COLLECTION, messageId);
  await updateDoc(messageRef, {
    isDeleted: true,
    deletedAt: serverTimestamp(),
    content: 'This message has been deleted',
  });
};

export const addReaction = async (
  messageId: string,
  userId: string,
  emoji: string
): Promise<void> => {
  const messageRef = doc(db, MESSAGES_COLLECTION, messageId);
  await updateDoc(messageRef, {
    [`reactions.${userId}`]: emoji,
  });
};

export const removeReaction = async (
  messageId: string,
  userId: string
): Promise<void> => {
  const messageRef = doc(db, MESSAGES_COLLECTION, messageId);
  const messageDoc = await getDoc(messageRef);
  if (messageDoc.exists()) {
    const reactions = { ...messageDoc.data().reactions };
    delete reactions[userId];
    await updateDoc(messageRef, { reactions });
  }
};

// ====================
// FILE OPERATIONS
// ====================

export const uploadMessageFile = async (
  file: File,
  conversationId: string,
  senderId: string
): Promise<{ url: string; fileName: string; fileSize: number }> => {
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filename = `${timestamp}_${sanitizedName}`;
  const storageRef = ref(
    storage,
    `connect/${conversationId}/${senderId}/${filename}`
  );

  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);

  return {
    url,
    fileName: file.name,
    fileSize: file.size,
  };
};

export const uploadGroupAvatar = async (
  file: File,
  conversationId: string
): Promise<{ url: string }> => {
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filename = `avatar_${timestamp}_${sanitizedName}`;
  const storageRef = ref(
    storage,
    `connect/avatars/${conversationId}/${filename}`
  );

  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);

  return { url };
};

// ====================
// TYPING INDICATORS
// ====================

export const setTyping = async (
  conversationId: string,
  userId: string,
  userName: string,
  isTyping: boolean
): Promise<void> => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  
  if (isTyping) {
    await updateDoc(conversationRef, {
      typingUsers: arrayUnion(userId),
    });
  } else {
    await updateDoc(conversationRef, {
      typingUsers: arrayRemove(userId),
    });
  }
};

export const subscribeToTyping = (
  conversationId: string,
  callback: (typingUserIds: string[]) => void
): (() => void) => {
  const conversationRef = doc(db, CONVERSATIONS_COLLECTION, conversationId);
  
  return onSnapshot(
    conversationRef,
    (snapshot) => {
      try {
        if (snapshot.exists()) {
          const data = snapshot.data();
          callback(data.typingUsers || []);
        } else {
          callback([]);
        }
      } catch (error) {
        console.error('Error processing typing indicator snapshot:', error);
        callback([]);
      }
    },
    (error) => {
      console.error('Error subscribing to typing indicators:', error);
      callback([]);
    }
  );
};
