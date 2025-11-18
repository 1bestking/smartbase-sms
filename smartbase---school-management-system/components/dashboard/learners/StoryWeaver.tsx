
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
// FIX: Corrected import path for ChatMessage type.
import { ChatMessage } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import Textarea from '../../ui/Textarea';
import { PaperAirplaneIcon } from '../../icons/PaperAirplaneIcon';
import { PencilIcon } from '../../icons/PencilIcon';

interface StoryWeaverProps {
  onClose: () => void;
}

const StoryWeaver: React.FC<StoryWeaverProps> = ({ onClose }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [storyParts, setStoryParts] = useState<ChatMessage[]>([
     {
        role: 'model',
        text: "Let's write a story together! To begin, write the first sentence or two, and I'll continue from there."
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const storyEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const chatSession = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are a collaborative and imaginative storyteller. Your goal is to continue the story started by the user in a creative and engaging way. 
                Adapt your writing style to match the user's tone. Only provide the next part of the story, without any commentary like "Here's the next part:".
                Keep your responses to one or two paragraphs unless the user asks for more.`,
            },
        });
        setChat(chatSession);
    } catch (error) {
        console.error("Failed to initialize Story Weaver:", error);
        setStoryParts(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
    }
  }, []);

  useEffect(() => {
    storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [storyParts]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || !chat || isLoading) return;

    const text = userInput;
    setUserInput('');
    
    setStoryParts(prev => [...prev, { role: 'user', text }]);
    setIsLoading(true);

    try {
        const responseStream = await chat.sendMessageStream({ message: text });
        
        let fullResponse = '';
        setStoryParts(prev => [...prev, { role: 'model', text: '' }]);

        for await (const chunk of responseStream) {
            fullResponse += chunk.text;
            setStoryParts(prev => {
                const newParts = [...prev];
                newParts[newParts.length - 1] = { role: 'model', text: fullResponse };
                return newParts;
            });
        }
    } catch(error) {
        console.error("Error sending message:", error);
        setStoryParts(prev => {
            const newParts = [...prev];
            newParts[newParts.length - 1] = { role: 'model', text: "Oops, I lost my train of thought! Could you repeat that?" };
            return newParts;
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
                    <PencilIcon className="w-6 h-6 text-cyan-500" />
                    <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Story Weaver</h2>
                </div>
                <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-2xl font-bold">&times;</button>
            </header>
            
            <main className="flex-1 p-6 overflow-y-auto space-y-4 font-serif text-lg leading-relaxed">
                {storyParts.map((part, index) => (
                    <div key={index} className={`p-3 rounded-lg ${part.role === 'user' ? 'bg-primary-50 dark:bg-primary-900/40' : 'bg-transparent'}`}>
                       <p className={`${part.role === 'user' ? 'text-primary-800 dark:text-primary-200' : 'text-neutral-700 dark:text-neutral-200'}`}>
                           {isLoading && part.text === '' && index === storyParts.length - 1 ? <span className="typing-indicator">...</span> : part.text}
                       </p>
                    </div>
                ))}
                <div ref={storyEndRef} />
            </main>

            <footer className="p-4 border-t border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/50">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                    <Textarea 
                        value={userInput}
                        onChange={e => setUserInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); } }}
                        placeholder="Continue the story..."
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
            .typing-indicator { animation: pulse 1.5s infinite; }
            @keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
        `}</style>
    </div>
  );
};

export default StoryWeaver;