import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Message, Conversation, User } from '../../types/connect';
import { 
  MoreVertical, 
  Reply, 
  Trash2, 
  Edit3, 
  Check, 
  CheckCheck,
  Users as UsersIcon,
  Download,
  Smile,
  Info,
  ArrowLeft
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import GroupInfoPanel from './GroupInfoPanel';
import DeleteConfirmationModal from './DeleteConfirmationModal';

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  currentUserId: string;
  onReply: (message: Message) => void;
  onEdit: (messageId: string, newContent: string) => void;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
  typingUsers: string[];
  participantsMap: Map<string, User>;
  onConversationUpdate?: () => void;
  onBack?: () => void;
}

const REACTION_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

const ChatWindow: React.FC<ChatWindowProps> = React.memo(({
  conversation,
  messages,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  onReact,
  typingUsers,
  participantsMap,
  onConversationUpdate,
  onBack,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showReactions, setShowReactions] = useState<string | null>(null);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; messageId: string; content: string }>({ isOpen: false, messageId: '', content: '' });
  const previousMessagesLengthRef = useRef<number>(0);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    // Only auto-scroll if new messages were added
    if (messages.length > previousMessagesLengthRef.current) {
      scrollToBottom();
    }
    previousMessagesLengthRef.current = messages.length;
  }, [messages, scrollToBottom]);

  const formatMessageTime = useCallback((date: Date) => {
    try {
      if (!date) return '';
      if (isToday(date)) {
        return format(date, 'h:mm a');
      } else if (isYesterday(date)) {
        return 'Yesterday ' + format(date, 'h:mm a');
      } else {
        return format(date, 'MMM d, h:mm a');
      }
    } catch (error) {
      console.error('Error formatting message time:', error);
      return '';
    }
  }, []);

  const formatDateSeparator = useCallback((date: Date) => {
    try {
      if (!date) return '';
      if (isToday(date)) return 'Today';
      if (isYesterday(date)) return 'Yesterday';
      return format(date, 'MMMM d, yyyy');
    } catch (error) {
      console.error('Error formatting date separator:', error);
      return '';
    }
  }, []);

  const shouldShowDateSeparator = useCallback((currentMsg: Message, previousMsg?: Message) => {
    if (!previousMsg) return true;
    const currentDate = new Date(currentMsg.createdAt).toDateString();
    const previousDate = new Date(previousMsg.createdAt).toDateString();
    return currentDate !== previousDate;
  }, []);

  const handleEditSave = useCallback((messageId: string) => {
    if (editContent && editContent.trim()) {
      onEdit(messageId, editContent.trim());
      setEditingMessageId(null);
      setEditContent('');
    }
  }, [editContent, onEdit]);

  const handleReaction = useCallback((messageId: string, emoji: string) => {
    onReact(messageId, emoji);
    setShowReactions(null);
  }, [onReact]);

  const getConversationTitle = useCallback(() => {
    if (!conversation) return '';
    
    if (conversation.type === 'group') {
      return conversation.name || 'Unnamed Group';
    }
    
    const otherParticipantId = conversation.participants?.find(id => id !== currentUserId);
    const otherUser = otherParticipantId ? participantsMap.get(otherParticipantId) : null;
    return otherUser?.name || 'Unknown User';
  }, [conversation, currentUserId, participantsMap]);

  const getConversationSubtitle = useCallback(() => {
    if (!conversation) return '';
    
    if (conversation.type === 'group') {
      return `${conversation.participants?.length || 0} members`;
    }
    
    const otherParticipantId = conversation.participants?.find(id => id !== currentUserId);
    const otherUser = otherParticipantId ? participantsMap.get(otherParticipantId) : null;
    
    if (otherUser?.isOnline) return 'Online';
    if (otherUser?.lastSeen) {
      try {
        return `Last seen ${formatMessageTime(otherUser.lastSeen)}`;
      } catch (error) {
        console.error('Error formatting last seen time:', error);
        return '';
      }
    }
    return '';
  }, [conversation, currentUserId, participantsMap, formatMessageTime]);

  if (!conversation) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50">
        <div className="text-center p-8">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UsersIcon className="w-10 h-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Connect</h3>
          <p className="text-gray-600">Select a conversation to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full max-w-full bg-white overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden w-full max-w-full">
        {/* Chat Header */}
        <div className="flex-shrink-0 px-4 md:px-6 py-4 border-b border-gray-200 bg-white shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Back Button - Mobile Only */}
              {onBack && (
                <button
                  onClick={onBack}
                  className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              {/* Avatar */}
              <div className="relative">
                {conversation.photoURL ? (
                  <img
                    src={conversation.photoURL}
                    alt={getConversationTitle()}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    conversation.type === 'group' ? 'bg-purple-100' : 'bg-gray-200'
                  }`}>
                    {conversation.type === 'group' ? (
                      <UsersIcon className="w-5 h-5 text-purple-600" />
                    ) : (
                      <div className="text-base font-semibold text-gray-600">
                        {getConversationTitle().charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Title */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{getConversationTitle()}</h2>
                <p className="text-sm text-gray-500">{getConversationSubtitle()}</p>
              </div>
            </div>

            {/* Actions */}
            <button 
              onClick={() => setShowGroupInfo(!showGroupInfo)}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
              title="Info"
            >
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-4 space-y-1 w-full">
        {messages.map((message, index) => {
          const isOwnMessage = message.senderId === currentUserId;
          const previousMessage = index > 0 ? messages[index - 1] : undefined;
          const showDate = shouldShowDateSeparator(message, previousMessage);
          const isEditing = editingMessageId === message.id;
          const hasReactions = message.reactions && Object.keys(message.reactions).length > 0;

          return (
            <React.Fragment key={message.id}>
              {/* Date Separator */}
              {showDate && (
                <div className="flex justify-center my-4">
                  <span className="bg-gray-200 text-gray-600 text-xs px-3 py-1 rounded-full">
                    {formatDateSeparator(message.createdAt)}
                  </span>
                </div>
              )}

              {/* Message */}
              <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-2 group animate-in fade-in slide-in-from-bottom-2 duration-300 w-full`}>
                <div className={`flex items-end gap-2 max-w-[85%] sm:max-w-[70%] ${isOwnMessage ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar for others */}
                  {!isOwnMessage && conversation.type === 'group' && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                      {message.senderPhotoURL ? (
                        <img src={message.senderPhotoURL} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <span className="text-xs font-semibold text-gray-600">
                          {message.senderName.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col">
                    {/* Sender name for group chats */}
                    {!isOwnMessage && conversation.type === 'group' && (
                      <span className="text-xs text-gray-600 mb-1 ml-3">{message.senderName}</span>
                    )}

                    {/* Reply preview */}
                    {message.replyTo && (
                      <div className={`mb-1 px-3 py-2 rounded-lg text-xs border-l-2 ${
                        isOwnMessage ? 'bg-blue-50 border-blue-500' : 'bg-gray-100 border-gray-400'
                      }`}>
                        <p className="font-medium text-gray-700">{message.replyTo.senderName}</p>
                        <p className="text-gray-600 truncate">{message.replyTo.content}</p>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div className="relative">
                      <div
                        className={`px-4 py-3 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md ${
                          isOwnMessage
                            ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white'
                            : 'bg-white border border-gray-200 text-gray-900'
                        } ${message.isDeleted ? 'italic opacity-70' : ''}`}
                      >
                        {isEditing ? (
                          <div>
                            <textarea
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              className="w-full px-2 py-1 bg-white text-gray-900 border border-gray-300 rounded"
                              rows={3}
                              autoFocus
                            />
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => handleEditSave(message.id)}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setEditingMessageId(null);
                                  setEditContent('');
                                }}
                                className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {/* File/Image Message */}
                            {message.type === 'image' && message.fileURL && (
                              <img 
                                src={message.fileURL} 
                                alt={message.fileName} 
                                className="max-w-full sm:max-w-xs rounded-lg mb-2 w-auto h-auto"
                              />
                            )}
                            {message.type === 'file' && message.fileURL && (
                              <a
                                href={message.fileURL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 p-2 bg-white bg-opacity-20 rounded-lg mb-2"
                              >
                                <Download className="w-4 h-4" />
                                <span className="text-sm">{message.fileName}</span>
                              </a>
                            )}

                            {/* Text Content */}
                            <p className="break-words whitespace-pre-wrap">{message.content}</p>

                            {/* Edited indicator */}
                            {message.editedAt && (
                              <span className="text-xs opacity-70 ml-2">(edited)</span>
                            )}
                          </>
                        )}
                      </div>

                      {/* Message Actions */}
                      {!isEditing && !message.isDeleted && (
                        <div className={`absolute top-0 ${isOwnMessage ? 'right-full mr-2' : 'left-full ml-2'} opacity-0 group-hover:opacity-100 transition-all duration-200 flex gap-1.5`}>
                          <button
                            onClick={() => setShowReactions(message.id)}
                            className="p-1.5 bg-white border-2 border-gray-200 rounded-full hover:bg-yellow-50 hover:border-yellow-300 transition-all duration-200 shadow-sm hover:shadow-md hover:scale-110"
                            title="React"
                          >
                            <Smile className="w-4 h-4 text-gray-600 hover:text-yellow-600" />
                          </button>
                          <button
                            onClick={() => onReply(message)}
                            className="p-1.5 bg-white border-2 border-gray-200 rounded-full hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 shadow-sm hover:shadow-md hover:scale-110"
                            title="Reply"
                          >
                            <Reply className="w-4 h-4 text-gray-600 hover:text-blue-600" />
                          </button>
                          {isOwnMessage && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingMessageId(message.id);
                                  setEditContent(message.content);
                                }}
                                className="p-1.5 bg-white border-2 border-gray-200 rounded-full hover:bg-green-50 hover:border-green-300 transition-all duration-200 shadow-sm hover:shadow-md hover:scale-110"
                                title="Edit"
                              >
                                <Edit3 className="w-4 h-4 text-gray-600 hover:text-green-600" />
                              </button>
                              <button
                                onClick={() => setDeleteModal({ isOpen: true, messageId: message.id, content: message.content })}
                                className="p-1.5 bg-white border-2 border-gray-200 rounded-full hover:bg-red-50 hover:border-red-300 transition-all duration-200 shadow-sm hover:shadow-md hover:scale-110"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* Reaction Picker */}
                      {showReactions === message.id && (
                        <div className="absolute top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 flex gap-1">
                          {REACTION_EMOJIS.map((emoji) => (
                            <button
                              key={emoji}
                              onClick={() => handleReaction(message.id, emoji)}
                              className="text-xl hover:bg-gray-100 rounded p-1 transition-colors"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Reactions Display */}
                    {hasReactions && (
                      <div className="flex flex-wrap gap-1 mt-1 ml-3">
                        {Object.entries(message.reactions!).map(([userId, emoji]) => {
                          const user = participantsMap.get(userId);
                          return (
                            <div
                              key={userId}
                              className="bg-gray-100 rounded-full px-2 py-0.5 text-xs flex items-center gap-1"
                              title={user?.name || 'Unknown'}
                            >
                              <span>{emoji}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Time and Read Status */}
                    <div className={`flex items-center gap-1 mt-1 ${isOwnMessage ? 'justify-end mr-3' : 'ml-3'}`}>
                      <span className="text-xs text-gray-500">{formatMessageTime(message.createdAt)}</span>
                      {isOwnMessage && (
                        <span className="text-xs">
                          {message.readBy.length > 1 ? (
                            <CheckCheck className="w-3 h-3 text-blue-600" />
                          ) : (
                            <Check className="w-3 h-3 text-gray-400" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="flex items-center gap-2 text-gray-500 text-sm ml-3">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
            <span>
              {typingUsers.map(id => participantsMap.get(id)?.name).filter(Boolean).join(', ')} 
              {typingUsers.length === 1 ? ' is' : ' are'} typing...
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
      </div>

      {/* Group Info Panel */}
      {showGroupInfo && conversation && (
        <GroupInfoPanel
          conversation={conversation}
          currentUserId={currentUserId}
          participantsMap={participantsMap}
          onClose={() => setShowGroupInfo(false)}
          onUpdateConversation={() => {
            if (onConversationUpdate) {
              onConversationUpdate();
            }
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, messageId: '', content: '' })}
        onConfirm={() => onDelete(deleteModal.messageId)}
        messageContent={deleteModal.content}
      />
    </div>
  );
});

ChatWindow.displayName = 'ChatWindow';

export default ChatWindow;
