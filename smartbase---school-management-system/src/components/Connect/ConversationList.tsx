import React, { useState, useMemo, useCallback } from 'react';
import { Conversation, User } from '../../types/connect';
import { Search, Plus, Users as UsersIcon, MessageCircle, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversationId?: string;
  currentUserId: string;
  onSelectConversation: (conversationId: string) => void;
  onNewChat: () => void;
  participantsMap: Map<string, User>;
  isAdmin: boolean;
}

const ConversationList: React.FC<ConversationListProps> = React.memo(({
  conversations,
  selectedConversationId,
  currentUserId,
  onSelectConversation,
  onNewChat,
  participantsMap,
  isAdmin,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = useMemo(() => conversations.filter((conversation) => {
    if (!searchQuery) return true;
    
    const query = searchQuery.toLowerCase();
    
    // For group chats, search by name
    if (conversation.type === 'group' && conversation.name) {
      return conversation.name.toLowerCase().includes(query);
    }
    
    // For direct chats, search by participant name
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(id => id !== currentUserId);
      if (otherParticipant) {
        const user = participantsMap.get(otherParticipant);
        return user?.name.toLowerCase().includes(query);
      }
    }
    
    return false;
  }), [conversations, searchQuery, currentUserId, participantsMap]);

  const getConversationDisplay = useCallback((conversation: Conversation) => {
    if (!conversation) {
      return {
        name: 'Unknown',
        avatar: undefined,
        isGroup: false,
      };
    }

    if (conversation.type === 'group') {
      return {
        name: conversation.name || 'Unnamed Group',
        avatar: conversation.photoURL,
        isGroup: true,
      };
    }
    
    // Direct chat - show other participant
    const otherParticipantId = conversation.participants?.find(id => id !== currentUserId);
    const otherUser = otherParticipantId ? participantsMap.get(otherParticipantId) : null;
    
    return {
      name: otherUser?.name || 'Unknown User',
      avatar: otherUser?.photoURL,
      isGroup: false,
      role: otherUser?.role,
      isOnline: otherUser?.isOnline,
    };
  }, [currentUserId, participantsMap]);

  const formatLastMessageTime = useCallback((timestamp: Date) => {
    try {
      if (!timestamp) return '';
      return formatDistanceToNow(timestamp, { addSuffix: true });
    } catch (error) {
      console.error('Error formatting time:', error);
      return '';
    }
  }, []);

  const getUnreadCount = useCallback((conversation: Conversation): number => {
    return conversation.unreadCount?.[currentUserId] || 0;
  }, [currentUserId]);

  const truncateMessage = useCallback((content: string, maxLength: number = 50) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  }, []);

  return (
    <div className="flex flex-col h-full w-full bg-white border-r-2 border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 p-4 md:p-6 border-b-2 border-gray-100 bg-gradient-to-r from-white to-blue-50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-xl">
              <MessageCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Chats</h2>
          </div>
          {isAdmin && (
            <button
              onClick={onNewChat}
              className="p-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
              title="New Chat"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 focus:bg-white text-sm transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain w-full">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <MessageCircle className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-500 font-medium mb-2">
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </p>
            <p className="text-sm text-gray-400 mb-4">
              {searchQuery
                ? 'Try a different search term'
                : isAdmin
                ? 'Start a new conversation'
                : 'Wait for someone to message you'}
            </p>
            {isAdmin && !searchQuery && (
              <button
                onClick={onNewChat}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                New Chat
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredConversations.map((conversation) => {
              const display = getConversationDisplay(conversation);
              const unreadCount = getUnreadCount(conversation);
              const isSelected = conversation.id === selectedConversationId;

              return (
                <button
                  key={conversation.id}
                  onClick={() => onSelectConversation(conversation.id)}
                  className={`w-full p-4 text-left transition-all duration-200 relative ${
                    isSelected 
                      ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-600 shadow-sm' 
                      : 'hover:bg-gray-50 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      {display.avatar ? (
                        <img
                          src={display.avatar}
                          alt={display.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          display.isGroup ? 'bg-purple-100' : 'bg-gray-200'
                        }`}>
                          {display.isGroup ? (
                            <UsersIcon className="w-6 h-6 text-purple-600" />
                          ) : (
                            <div className="text-lg font-semibold text-gray-600">
                              {display.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Online indicator for direct chats */}
                      {!display.isGroup && display.isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <h3 className={`font-semibold truncate ${
                            unreadCount > 0 ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {display.name}
                          </h3>
                          {display.isGroup && (
                            <span className="flex-shrink-0 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                              {conversation.participants.length} members
                            </span>
                          )}
                        </div>
                        
                        {conversation.lastMessage && (
                          <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                            {formatLastMessageTime(conversation.lastMessage.timestamp)}
                          </span>
                        )}
                      </div>

                      {/* Role badge for direct chats */}
                      {!display.isGroup && display.role && (
                        <span className="inline-block text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded mb-1">
                          {display.role}
                        </span>
                      )}

                      {/* Last message */}
                      <div className="flex items-center justify-between">
                        <p className={`text-sm truncate flex-1 ${
                          unreadCount > 0 ? 'text-gray-900 font-medium' : 'text-gray-500'
                        }`}>
                          {conversation.lastMessage ? (
                            <>
                              {conversation.lastMessage.senderId === currentUserId && (
                                <span className="text-gray-400 mr-1">You: </span>
                              )}
                              {conversation.lastMessage.type === 'image' && '📷 Photo'}
                              {conversation.lastMessage.type === 'file' && '📎 File'}
                              {conversation.lastMessage.type === 'text' && 
                                truncateMessage(conversation.lastMessage.content, 40)
                              }
                            </>
                          ) : (
                            <span className="text-gray-400 italic">No messages yet</span>
                          )}
                        </p>

                        {/* Unread badge */}
                        {unreadCount > 0 && (
                          <span className="flex-shrink-0 ml-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

ConversationList.displayName = 'ConversationList';

export default ConversationList;
