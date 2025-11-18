import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, X, Image as ImageIcon, FileText, Bold, Italic, Code } from 'lucide-react';
import { Message } from '../../types/connect';

interface MessageComposerProps {
  onSendMessage: (content: string, type: 'text' | 'image' | 'file', fileData?: { file: File }) => void;
  onTyping: (isTyping: boolean) => void;
  replyTo?: Message | null;
  onCancelReply?: () => void;
  disabled?: boolean;
}

// Emoji categories for enhanced picker
const EMOJI_CATEGORIES = {
  'Smileys': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔'],
  'Gestures': ['👍', '👎', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻'],
  'Hearts': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝'],
  'Celebrate': ['🎉', '🎊', '🎈', '🎁', '🏆', '🥇', '🥈', '🥉', '⭐', '🌟', '✨', '💫', '🎯', '🎪', '🎭', '🎨', '🎬', '🎤'],
  'Objects': ['💯', '✅', '❌', '🔥', '💥', '💢', '💨', '💬', '💭', '🗯️', '💤', '📱', '💻', '⌨️', '🖥️', '📚', '📖', '✏️'],
};

const MessageComposer: React.FC<MessageComposerProps> = React.memo(({
  onSendMessage,
  onTyping,
  replyTo,
  onCancelReply,
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [selectedEmojiCategory, setSelectedEmojiCategory] = useState('Smileys');
  const [isUploading, setIsUploading] = useState(false);
  const [filePreview, setFilePreview] = useState<{ name: string; type: string; url?: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [message]);

  // Click outside to close emoji picker
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Typing indicator
    onTyping(true);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      onTyping(false);
    }, 2000);
  };

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim(), 'text');
      setMessage('');
      onTyping(false);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (onCancelReply) {
        onCancelReply();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
    textareaRef.current?.focus();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || disabled) return;

    // Show preview for images
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setFilePreview({ name: file.name, type: 'image', url });
    } else {
      setFilePreview({ name: file.name, type: 'file' });
    }

    setIsUploading(true);
    try {
      const isImage = file.type.startsWith('image/');
      await onSendMessage(file.name, isImage ? 'image' : 'file', { file });
      setFilePreview(null);
    } catch (error) {
      console.error('Error uploading file:', error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const cancelFilePreview = () => {
    if (filePreview?.url) {
      URL.revokeObjectURL(filePreview.url);
    }
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex-shrink-0 border-t border-gray-200 bg-white shadow-lg w-full max-w-full overflow-hidden">
      {/* Reply Preview */}
      {replyTo && (
        <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-blue-700 font-semibold mb-1">
                <Reply className="w-3 h-3 inline mr-1" />
                Replying to {replyTo.senderName}
              </p>
              <p className="text-sm text-gray-800 truncate">
                {replyTo.content}
              </p>
            </div>
            {onCancelReply && (
              <button
                onClick={onCancelReply}
                className="ml-3 p-1.5 text-blue-700 hover:bg-blue-200 rounded-full transition-all duration-200 hover:scale-110"
                title="Cancel reply"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* File Preview */}
      {filePreview && (
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {filePreview.type === 'image' && filePreview.url ? (
              <img src={filePreview.url} alt="Preview" className="w-16 h-16 object-cover rounded-lg border border-gray-300" />
            ) : (
              <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-500" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{filePreview.name}</p>
              <p className="text-xs text-gray-500">Ready to send</p>
            </div>
            <button
              onClick={cancelFilePreview}
              className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-full transition-colors"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="p-4 bg-gradient-to-b from-white to-gray-50 w-full">
        <div className="flex items-end gap-3 w-full">
          {/* File Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isUploading}
            className="p-2.5 text-gray-600 hover:text-blue-600 hover:bg-blue-100 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110"
            title="Attach file"
          >
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.txt,.xlsx,.ppt,.pptx"
          />

          {/* Message Input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleMessageChange}
              onKeyDown={handleKeyDown}
              placeholder={disabled ? 'You cannot send messages' : 'Type a message... (Press Enter to send, Shift+Enter for new line)'}
              disabled={disabled}
              rows={1}
              className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
              style={{ maxHeight: '120px' }}
            />
            
            {/* Emoji Button */}
            <div className="absolute right-2 bottom-2">
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                disabled={disabled}
                className="p-1.5 text-gray-600 hover:text-yellow-500 hover:bg-yellow-50 rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110"
                title="Add emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
              
              {/* Enhanced Emoji Picker */}
              {showEmojiPicker && (
                <div 
                  ref={emojiPickerRef}
                  className="absolute bottom-full right-0 mb-2 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl w-80 max-w-[90vw] z-50 animate-in fade-in slide-in-from-bottom-2 duration-200"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <span className="text-sm font-bold text-gray-800">Emojis</span>
                    <button
                      onClick={() => setShowEmojiPicker(false)}
                      className="p-1 text-gray-500 hover:text-gray-700 hover:bg-white rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Category Tabs */}
                  <div className="flex gap-1 px-2 py-2 border-b border-gray-200 bg-gray-50 overflow-x-auto">
                    {Object.keys(EMOJI_CATEGORIES).map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedEmojiCategory(category)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                          selectedEmojiCategory === category
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-white text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                  
                  {/* Emoji Grid */}
                  <div className="p-3 max-h-64 overflow-y-auto">
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJI_CATEGORIES[selectedEmojiCategory as keyof typeof EMOJI_CATEGORIES].map((emoji, index) => (
                        <button
                          key={`${emoji}-${index}`}
                          onClick={() => handleEmojiClick(emoji)}
                          className="text-2xl hover:bg-blue-100 rounded-lg p-2 transition-all duration-150 hover:scale-125"
                          title={emoji}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={!message.trim() || disabled || isUploading}
            className="p-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-500 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
            title="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {/* Status Bar */}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Upload Status */}
            {isUploading && (
              <div className="text-sm text-blue-600 flex items-center gap-2 animate-pulse">
                <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                <span className="font-medium">Uploading file...</span>
              </div>
            )}
          </div>

          {/* Character Count */}
          {message.length > 0 && (
            <div className={`text-xs font-medium transition-colors ${
              message.length > 900 
                ? 'text-red-600' 
                : message.length > 700 
                ? 'text-yellow-600' 
                : 'text-gray-500'
            }`}>
              {message.length} / 1000
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

MessageComposer.displayName = 'MessageComposer';

export default MessageComposer;
