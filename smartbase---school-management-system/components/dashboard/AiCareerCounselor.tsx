
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
// FIX: Corrected import path for ChatMessage type.
import { ChatMessage } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';
import { PaperAirplaneIcon } from '../icons/PaperAirplaneIcon';
import { BriefcaseIcon } from '../icons/BriefcaseIcon';

const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
  return <div style={{whiteSpace: 'pre-wrap'}} dangerouslySetInnerHTML={{ __html: formattedText }} />;
};

interface AiCareerCounselorProps {
  onClose: () => void;
}

const AiCareerCounselor: React.FC<AiCareerCounselorProps> = ({ onClose }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([
     {
        role: 'model',
        text: "Hello Sophia! I'm your AI Career Counselor. I can help you explore career paths, identify your strengths, and plan for your future. To start, what subjects do you enjoy the most in school?"
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const chatSession = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are a warm, insightful, and knowledgeable AI Career Counselor for a high school student named Sophia.
                Your purpose is to help her explore potential career paths based on her interests, skills, and school subjects.
                Ask open-ended questions to understand her passions. Suggest concrete career options, potential college majors, and skills she could start developing now.
                Maintain an encouraging and forward-looking tone. Use markdown formatting like **bolding** for emphasis on careers or skills.`,
            },
        });
        setChat(chatSession);
    } catch (error) {
        console.error("Failed to initialize AI Career Counselor:", error);
        setHistory(prev => [...prev, { role: 'model', text: "I'm having a little trouble connecting at the moment. Please try again soon." }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !chat || isLoading) return;

    const text = userInput;
    setUserInput('');
    
    setHistory(prev => [...prev, { role: 'user', text }]);
    setIsLoading(true);

    try {
        const responseStream = await chat.sendMessageStream({ message: text });
        
        let fullResponse = '';
        setHistory(prev => [...prev, { role: 'model', text: '' }]);

        for await (const chunk of responseStream) {
            fullResponse += chunk.text;
            setHistory(prev => {
                const newHistory = [...prev];
                newHistory[newHistory.length - 1] = { role: 'model', text: fullResponse };
                return newHistory;
            });
        }
    } catch(error) {
        console.error("Error sending message:", error);
        setHistory(prev => {
            const newHistory = [...prev];
            newHistory[newHistory.length - 1] = { role: 'model', text: "I'm sorry, I encountered an issue. Could you please ask your question again?" };
            return newHistory;
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
        <Card className="w-full max-w-2xl h-[90vh] flex flex-col p-0">
            <header className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center space-x-3">
                    <BriefcaseIcon className="w-6 h-6 text-indigo-500" />
                    <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Career Counselor</h2>
                </div>
                <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-2xl font-bold">&times;</button>
            </header>
            
            <main className="flex-1 p-6 overflow-y-auto space-y-6">
                {history.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0"><BriefcaseIcon className="w-5 h-5 text-indigo-500" /></div>}
                        <div className={`max-w-md px-4 py-3 rounded-xl prose prose-sm dark:prose-invert max-w-none ${msg.role === 'user' ? 'bg-primary-500 text-white rounded-bl-none' : 'bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-100 rounded-br-none'}`}>
                           {isLoading && msg.text === '' && index === history.length - 1 ? <div className="typing-indicator"><span></span><span></span><span></span></div> : <SimpleMarkdown text={msg.text} />}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </main>

            <footer className="p-4 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/50">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                    <Textarea 
                        value={userInput}
                        onChange={e => setUserInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
                        placeholder="Tell me about your interests..."
                        rows={1}
                        className="flex-grow resize-none"
                        disabled={isLoading}
                    />
                    <Button type="submit" disabled={isLoading || !userInput.trim()}>
                        <PaperAirplaneIcon className="w-5 h-5"/>
                    </Button>
                </form>
            </footer>
        </Card>
        <style>{`
            .animate-fade-in { animation: fadeIn 0.3s ease-out; }
            @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            .typing-indicator { display: flex; align-items: center; padding: 8px 0; }
            .typing-indicator span { height: 8px; width: 8px; margin: 0 2px; background-color: #9ca3af; border-radius: 50%; display: inline-block; animation: bounce 1.2s infinite ease-in-out; }
            .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
            .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
            @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1.0); } }
        `}</style>
    </div>
  );
};

export default AiCareerCounselor;