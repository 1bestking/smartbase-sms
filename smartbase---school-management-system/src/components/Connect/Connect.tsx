import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import ConversationList from './ConversationList';
import ChatWindow from './ChatWindow';
import MessageComposer from './MessageComposer';
import NewChatModal from './NewChatModal';
import ErrorBoundary from './ErrorBoundary';
import { Conversation, Message, User } from '../../types/connect';
import * as connectService from '../../services/connectService';
import toast from 'react-hot-toast';
import { Menu, X, MessageSquare, WifiOff, Wifi } from 'lucide-react';
import { useWebSocket } from '../../hooks/useWebSocket';

// Add CSS to ensure scroll isolation and prevent horizontal scroll
const scrollIsolationStyle = `
  .connect-scroll-container {
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }
  body {
    overflow-x: hidden;
    max-width: 100vw;
  }
  * {
    box-sizing: border-box;
  }
`;

const Connect: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [participantsMap, setParticipantsMap] = useState<Map<string, User>>(new Map());
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // WebSocket integration for real-time updates
  const { isConnected: wsConnected, lastMessage: wsLastMessage } = useWebSocket({
    autoConnect: false, // Connect manually when user is authenticated
    onMessage: (message) => {
      // Handle real-time WebSocket messages
      if (message.type === 'chat_message' && message.payload?.conversationId === selectedConversationId) {
        // New message received - Firestore listener will handle it
        console.log('New chat message via WebSocket');
      }
    },
  });

  const selectedConversation = useMemo(
    () => conversations.find(c => c.id === selectedConversationId) || null,
    [conversations, selectedConversationId]
  );
  
  const isAdmin = useMemo(
    () => user?.role === 'admin' || user?.role === 'superAdmin',
    [user?.role]
  );

  // Load participants helper
  const loadAllParticipants = useCallback(async (convos: Conversation[]) => {
    if (!convos || convos.length === 0) {
      setParticipantsMap(new Map());
      return;
    }

    const allParticipantIds = new Set<string>();
    convos.forEach(convo => {
      if (convo && convo.participants) {
        convo.participants.forEach(id => {
          if (id) allParticipantIds.add(id);
        });
      }
    });

    if (allParticipantIds.size === 0) {
      setParticipantsMap(new Map());
      return;
    }

    try {
      const users = await connectService.getUsersById(Array.from(allParticipantIds));
      const newMap = new Map<string, User>();
      users.forEach(u => {
        if (u && u.id) newMap.set(u.id, u);
      });
      setParticipantsMap(newMap);
    } catch (error) {
      console.error('Error loading participants:', error);
      toast.error('Failed to load user information');
    }
  }, []);

  // Subscribe to conversations
  useEffect(() => {
    if (!user || !user.id || !user.schoolId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const unsubscribe = connectService.subscribeToConversations(
        user.id,
        user.schoolId,
        (updatedConversations) => {
          setConversations(updatedConversations || []);
          setIsLoading(false);
          setError(null);
          
          // Load participants for all conversations
          loadAllParticipants(updatedConversations || []);
        }
      );

      return () => {
        if (unsubscribe) unsubscribe();
      };
    } catch (error) {
      console.error('Error subscribing to conversations:', error);
      setError('Failed to load conversations');
      setIsLoading(false);
      toast.error('Failed to load conversations');
    }
  }, [user, loadAllParticipants]);

  // Subscribe to messages for selected conversation
  useEffect(() => {
    if (!selectedConversationId) {
      setMessages([]);
      return;
    }

    try {
      const unsubscribe = connectService.subscribeToMessages(
        selectedConversationId,
        (updatedMessages) => {
          setMessages(updatedMessages || []);
          
          // Mark messages as read
          if (user && user.id) {
            connectService.markMessagesAsRead(selectedConversationId, user.id)
              .catch(error => console.error('Error marking messages as read:', error));
          }
        }
      );

      return () => {
        if (unsubscribe) unsubscribe();
      };
    } catch (error) {
      console.error('Error subscribing to messages:', error);
      toast.error('Failed to load messages');
    }
  }, [selectedConversationId, user]);

  // Subscribe to typing indicators
  useEffect(() => {
    if (!selectedConversationId) {
      setTypingUsers([]);
      return;
    }

    try {
      const unsubscribe = connectService.subscribeToTyping(
        selectedConversationId,
        (userIds) => {
          // Filter out current user
          setTypingUsers((userIds || []).filter(id => id && id !== user?.id));
        }
      );

      return () => {
        if (unsubscribe) unsubscribe();
      };
    } catch (error) {
      console.error('Error subscribing to typing indicators:', error);
    }
  }, [selectedConversationId, user]);


  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setReplyTo(null);
    // Close sidebar on mobile after selection
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleSendMessage = async (
    content: string,
    type: 'text' | 'image' | 'file',
    fileData?: { file: File }
  ) => {
    if (!user || !selectedConversationId) return;

    try {
      let fileURL: string | undefined;
      let fileName: string | undefined;
      let fileSize: number | undefined;

      // Upload file if provided
      if (fileData && (type === 'image' || type === 'file')) {
        const uploadResult = await connectService.uploadMessageFile(
          fileData.file,
          selectedConversationId,
          user.id
        );
        fileURL = uploadResult.url;
        fileName = uploadResult.fileName;
        fileSize = uploadResult.fileSize;
      }

      // Handle user name from different field formats
      const userName = (user as any).name || `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || user.email || 'Unknown User';
      const userPhoto = (user as any).photoURL || (user as any).avatar;

      await connectService.sendMessage(
        {
          conversationId: selectedConversationId,
          type,
          content: content || fileName || 'File',
          fileURL,
          fileName,
          fileSize,
          replyTo: replyTo ? {
            messageId: replyTo.id,
            content: replyTo.content,
            senderName: replyTo.senderName,
          } : undefined,
        },
        user.id,
        userName,
        userPhoto
      );

      setReplyTo(null);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const handleTyping = useCallback(
    async (isTyping: boolean) => {
      if (!user || !selectedConversationId) return;

      try {
        const userName = (user as any).name || `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || user.email || 'Unknown User';
        await connectService.setTyping(
          selectedConversationId,
          user.id,
          userName,
          isTyping
        );
      } catch (error) {
        console.error('Error setting typing status:', error);
      }
    },
    [user, selectedConversationId]
  );

  const handleReply = (message: Message) => {
    setReplyTo(message);
  };

  const handleEditMessage = async (messageId: string, newContent: string) => {
    try {
      await connectService.editMessage(messageId, newContent);
      toast.success('Message edited');
    } catch (error) {
      console.error('Error editing message:', error);
      toast.error('Failed to edit message');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await connectService.deleteMessage(messageId);
      toast.success('Message deleted');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    if (!user) return;

    try {
      // Check if user already reacted with this emoji
      const message = messages.find(m => m.id === messageId);
      if (message?.reactions?.[user.id] === emoji) {
        await connectService.removeReaction(messageId, user.id);
      } else {
        await connectService.addReaction(messageId, user.id, emoji);
      }
    } catch (error) {
      console.error('Error reacting to message:', error);
      toast.error('Failed to react');
    }
  };

  const handleNewChatCreated = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    setShowNewChatModal(false);
  };

  const handleConversationUpdate = useCallback(() => {
    // Refresh conversations and participants
    if (user) {
      connectService.getConversations(user.id, user.schoolId).then((updatedConversations) => {
        setConversations(updatedConversations);
        loadAllParticipants(updatedConversations);
      }).catch(error => {
        console.error('Error refreshing conversations:', error);
        toast.error('Failed to refresh conversations');
      });
    }
  }, [user, loadAllParticipants]);

  const handleBackToConversations = useCallback(() => {
    setSelectedConversationId(null);
    setReplyTo(null);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please log in</h2>
          <p className="text-gray-600">You need to be logged in to use Connect</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
    <>
      <style>{scrollIsolationStyle}</style>
      <div className="flex h-screen w-full max-w-full bg-gradient-to-br from-gray-50 via-gray-100 to-blue-50 overflow-hidden overscroll-none">

      {/* Sidebar - Conversation List */}
      <div
        className={`${
          isSidebarOpen || !selectedConversationId ? 'block translate-x-0' : 'hidden md:block md:translate-x-0'
        } fixed md:relative z-40 w-full md:w-96 md:flex-shrink-0 h-full transition-all duration-300 ease-in-out shadow-2xl md:border-r-2 md:border-gray-200 overflow-hidden`}
      >
        {isLoading ? (
          <div className="flex items-center justify-center h-full bg-white">
            <div className="text-center">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading conversations...</p>
            </div>
          </div>
        ) : (
          <ConversationList
            conversations={conversations}
            selectedConversationId={selectedConversationId}
            currentUserId={user.id}
            onSelectConversation={handleSelectConversation}
            onNewChat={() => setShowNewChatModal(true)}
            participantsMap={participantsMap}
            isAdmin={isAdmin}
          />
        )}
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className={`${
        selectedConversationId ? 'flex' : 'hidden md:flex'
      } flex-1 flex-col h-full w-full min-w-0 max-w-full overflow-hidden`}>
        <ChatWindow
          conversation={selectedConversation}
          messages={messages}
          currentUserId={user.id}
          onReply={handleReply}
          onEdit={handleEditMessage}
          onDelete={handleDeleteMessage}
          onReact={handleReact}
          typingUsers={typingUsers}
          participantsMap={participantsMap}
          onConversationUpdate={handleConversationUpdate}
          onBack={handleBackToConversations}
        />
        
        {selectedConversation && (
          <MessageComposer
            onSendMessage={handleSendMessage}
            onTyping={handleTyping}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
            disabled={false}
          />
        )}
      </div>

      {/* New Chat Modal */}
      <NewChatModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        currentUserId={user.id}
        schoolId={user.schoolId}
        onChatCreated={handleNewChatCreated}
      />
      </div>
    </>
    </ErrorBoundary>
  );
};

export default Connect;
