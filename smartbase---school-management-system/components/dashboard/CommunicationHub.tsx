
import React, { useState, useEffect, useRef, useMemo } from 'react';
// FIX: Corrected import path for Conversation, Message, and Participant types.
import { Conversation, Message, Participant, UserRole } from '../../types';
import Card from '../ui/Card';
import Textarea from '../ui/Textarea';
import { PaperAirplaneIcon } from '../icons/PaperAirplaneIcon';
import { HashtagIcon } from '../icons/HashtagIcon';
import { UserGroupIcon } from '../icons/UserGroupIcon';
import { UserIcon } from '../icons/UserIcon';
import { VideoCameraIcon } from '../icons/VideoCameraIcon';
import Button from '../ui/Button';
import { PaperClipIcon } from '../icons/PaperClipIcon';

interface CommunicationHubProps {
  conversations: Conversation[];
  currentUserId: string;
  currentUserRole: UserRole;
}

const ConversationIcon: React.FC<{type: Conversation['type']}> = ({ type }) => {
    switch (type) {
        case 'class': return <HashtagIcon className="w-5 h-5 text-neutral-400" />;
        case 'parent-teacher': return <UserGroupIcon className="w-5 h-5 text-neutral-400" />;
        case 'direct': return <UserIcon className="w-5 h-5 text-neutral-400" />;
        default: return null;
    }
}

const CommunicationHub: React.FC<CommunicationHubProps> = ({ conversations, currentUserId, currentUserRole }) => {
  const [activeConversationId, setActiveConversationId] = useState<string | null>(conversations.length > 0 ? conversations[0].id : null);
  const [currentConversations, setCurrentConversations] = useState<Conversation[]>(conversations);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationId, currentConversations]);
  
  const conversationGroups: Record<string, Conversation[]> = useMemo(() => {
    return {
        'Classes': currentConversations.filter(c => c.type === 'class'),
        'Parent-Teacher': currentConversations.filter(c => c.type === 'parent-teacher'),
        'Direct Messages': currentConversations.filter(c => c.type === 'direct'),
    }
  }, [currentConversations]);
  
  const activeConversation = currentConversations.find(c => c.id === activeConversationId);

  const getConversationTitle = (convo: Conversation): string => {
      if (convo.type === 'class') {
          return convo.participants.find(p => p.id.startsWith('t'))?.name || 'Class Channel';
      }
      return convo.participants.find(p => p.id !== currentUserId)?.name || 'Conversation';
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId) return;

    const newMessageObj: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUserId,
      text: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCurrentConversations(prev => 
        prev.map(convo => 
            convo.id === activeConversationId 
            ? { ...convo, messages: [...convo.messages, newMessageObj] }
            : convo
        )
    );
    setNewMessage('');
  };

  const canStartVideoCall = currentUserRole === 'teacher' || currentUserRole === 'admin' || currentUserRole === 'superAdmin';

  return (
    <Card className="flex flex-1 overflow-hidden p-0 h-full">
      {/* Conversation List */}
      <div className="w-80 border-r border-neutral-200 dark:border-neutral-700/50 flex flex-col">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-700/50">
          <h3 className="text-lg font-bold">Collaboration Hub</h3>
        </div>
        <div className="overflow-y-auto flex-grow">
          {Object.entries(conversationGroups).map(([type, convos]) => {
              if (convos.length === 0) return null;
              return (
                <div key={type}>
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider px-4 py-2 mt-2">
                        {type}
                    </h4>
                    {convos.map(convo => {
                        const title = getConversationTitle(convo);
                        const lastMessage = convo.messages[convo.messages.length - 1];
                        return (
                          <div
                            key={convo.id}
                            onClick={() => setActiveConversationId(convo.id)}
                            className={`p-2 px-4 cursor-pointer flex items-center space-x-3 border-l-4 ${
                              activeConversationId === convo.id
                                ? 'bg-primary-50 dark:bg-primary-900/50 border-primary-500'
                                : 'border-transparent hover:bg-neutral-100 dark:hover:bg-neutral-700/50'
                            }`}
                          >
                            <ConversationIcon type={convo.type} />
                            <div className="flex-1 overflow-hidden">
                                <p className="font-semibold text-sm text-neutral-800 dark:text-neutral-100 truncate">{title}</p>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">{lastMessage?.text}</p>
                            </div>
                          </div>
                        );
                    })}
                </div>
              )
          })}
        </div>
      </div>

      {/* Message View */}
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <>
            <div className="p-4 border-b border-neutral-200 dark:border-neutral-700/50 flex items-center justify-between space-x-3">
               <div className="flex items-center space-x-3">
                <ConversationIcon type={activeConversation.type} />
                <div>
                    <h3 className="text-lg font-bold">{getConversationTitle(activeConversation)}</h3>
                    {activeConversation.description && <p className="text-xs text-neutral-500">{activeConversation.description}</p>}
                </div>
               </div>
               <div className="flex items-center space-x-2">
                {canStartVideoCall && (
                    <Button variant="secondary" size="sm">
                        <VideoCameraIcon className="w-4 h-4 mr-2"/>
                        Start Video Call
                    </Button>
                )}
               </div>
            </div>
            <div className="flex-grow p-6 overflow-y-auto bg-neutral-50/50 dark:bg-neutral-900/50 space-y-4">
              {activeConversation.messages.map(msg => {
                 const sender = activeConversation.participants.find(p => p.id === msg.senderId) || { name: 'Unknown', avatar: ''};
                return (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}>
                    {msg.senderId !== currentUserId && (
                        <img src={sender.avatar} title={sender.name} className="w-8 h-8 rounded-full self-start"/>
                    )}
                    <div className={`max-w-xl px-4 py-2 rounded-xl ${msg.senderId === currentUserId ? 'bg-primary-500 text-white rounded-br-none' : 'bg-white dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-bl-none'}`}>
                        <p className="text-sm">{msg.text}</p>
                    </div>
                    </div>
                )
              })}
               <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-neutral-200 dark:border-neutral-700/50 bg-white dark:bg-neutral-800">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <Button variant="ghost" type="button"><PaperClipIcon className="w-5 h-5"/></Button>
                    <Textarea 
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleSendMessage(e); }}
                        placeholder={`Message ${getConversationTitle(activeConversation)}...`}
                        rows={1}
                        className="flex-grow resize-none"
                    />
                    <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white rounded-full p-3 inline-flex items-center justify-center transition-colors disabled:opacity-50" disabled={!newMessage.trim()}>
                        <PaperAirplaneIcon className="w-5 h-5"/>
                    </button>
                </form>
            </div>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center text-neutral-500">
            <p>Select a conversation to start messaging.</p>
          </div>
        )}
      </div>
    </Card>
  );
};

export default CommunicationHub;