
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import Textarea from '../../ui/Textarea';
import { SparklesIcon } from '../../icons/SparklesIcon';

interface AIAssignmentHelperProps {
  onClose: () => void;
}

const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  const formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/```([\s\S]*?)```/g, '<pre class="bg-neutral-200 dark:bg-neutral-900 p-2 rounded-md"><code>$1</code></pre>')
    .replace(/`(.*?)`/g, '<code class="bg-neutral-200 dark:bg-neutral-900 px-1 rounded-sm">$1</code>');
  return <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: formattedText.replace(/\n/g, '<br />') }} />;
};

const AIAssignmentHelper: React.FC<AIAssignmentHelperProps> = ({ onClose }) => {
    const [topic, setTopic] = useState('');
    const [task, setTask] = useState('explain');
    const [result, setResult] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!topic) {
            setError('Please enter a topic or question.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult('');

        let prompt = '';
        switch(task) {
            case 'explain':
                prompt = `You are a helpful high school tutor. Explain the following topic or concept clearly and concisely: "${topic}". Use analogies and simple examples where possible. Use markdown for formatting.`;
                break;
            case 'summarize':
                prompt = `You are a skilled academic assistant. Summarize the key points from the following text: "${topic}". The summary should be in bullet points. Use markdown for formatting.`;
                break;
            case 'brainstorm':
                prompt = `You are a creative thinking partner. Brainstorm ideas for an essay or project on the topic: "${topic}". Provide at least 5 distinct ideas with a brief description for each. Use markdown for formatting.`;
                break;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setResult(response.text);
        } catch (e) {
            console.error(e);
            setError('Sorry, something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <Card className="w-full max-w-2xl h-[90vh] flex flex-col p-0">
                 <header className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700">
                    <div className="flex items-center space-x-3">
                        <SparklesIcon className="w-6 h-6 text-indigo-500" />
                        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Assignment Helper</h2>
                    </div>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-2xl font-bold">&times;</button>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">
                    <div className="space-y-4">
                        <Textarea 
                            label="What do you need help with?"
                            rows={4}
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Enter a topic, question, or paste text to summarize..."
                        />
                        <div className="flex items-center justify-between">
                             <div className="flex items-center space-x-2 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                               <Button size="sm" variant={task === 'explain' ? 'secondary' : 'ghost'} onClick={() => setTask('explain')}>Explain</Button>
                               <Button size="sm" variant={task === 'summarize' ? 'secondary' : 'ghost'} onClick={() => setTask('summarize')}>Summarize</Button>
                               <Button size="sm" variant={task === 'brainstorm' ? 'secondary' : 'ghost'} onClick={() => setTask('brainstorm')}>Brainstorm</Button>
                             </div>
                            <Button onClick={handleGenerate} disabled={isLoading}>
                                {isLoading ? 'Generating...' : 'Generate'}
                            </Button>
                        </div>
                    </div>

                    {(isLoading || error || result) && (
                        <div className="mt-6 border-t border-neutral-200 dark:border-neutral-700 pt-6">
                            {isLoading && <p>Thinking...</p>}
                            {error && <p className="text-error">{error}</p>}
                            {result && <SimpleMarkdown text={result} />}
                        </div>
                    )}
                </main>

            </Card>
             <style>{`.animate-fade-in { animation: fadeIn 0.3s ease-out; } @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
        </div>
    );
};

export default AIAssignmentHelper;
