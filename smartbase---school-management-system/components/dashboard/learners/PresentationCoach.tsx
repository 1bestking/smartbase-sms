
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { MicrophoneIcon } from '../../icons/MicrophoneIcon';
import { SparklesIcon } from '../../icons/SparklesIcon';

// Check for SpeechRecognition API
// FIX: Cast window to any to access browser-specific SpeechRecognition APIs without TypeScript errors.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;
if (recognition) {
    recognition.continuous = true;
    recognition.interimResults = true;
}

const formatFeedback = (text: string) => {
    return text
        .split('\n')
        .map((line, index) => {
            line = line.trim();
            if (line.startsWith('* ')) {
                return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
            }
            if (line.startsWith('##')) {
                return <h4 key={index} className="text-lg font-semibold mt-4 mb-2 text-neutral-800 dark:text-neutral-100">{line.substring(2).trim()}</h4>;
            }
             if (line.startsWith('**') && line.endsWith('**')) {
                return <p key={index} className="font-bold my-2">{line.substring(2, line.length - 2)}</p>;
            }
            if (line.length > 0) {
                return <p key={index} className="mb-2">{line}</p>;
            }
            return null;
        })
        .filter(Boolean);
};

interface PresentationCoachProps {
  onClose: () => void;
}

const PresentationCoach: React.FC<PresentationCoachProps> = ({ onClose }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [feedback, setFeedback] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        if (!recognition) {
            setError("Speech recognition is not supported in your browser. Please try Chrome or Edge.");
        }
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
            if (recognition && isRecording) {
                recognition.stop();
            }
        };
    }, [isRecording]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            if (recognition) {
                recognition.onresult = (event: any) => {
                    let finalTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        }
                    }
                    setTranscript(prev => prev + finalTranscript);
                };
                recognition.start();
            }
            setIsRecording(true);
            setTranscript('');
            setFeedback(null);
            setError(null);
        } catch (err) {
            console.error("Error accessing media devices.", err);
            setError("Could not access camera and microphone. Please check your browser permissions.");
        }
    };

    const stopRecording = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (recognition) {
            recognition.stop();
        }
        setIsRecording(false);
        if (transcript.trim().length > 10) { // Only generate feedback if there's enough text
            generateFeedback();
        } else {
            setFeedback("Not enough speech was detected to provide feedback.");
        }
    };

    const generateFeedback = async () => {
        setIsLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
                You are an expert public speaking coach. Analyze the following presentation transcript and provide constructive feedback.
                Focus on the following areas:
                1.  **Clarity and Conciseness:** Was the message easy to understand?
                2.  **Pacing and Flow:** Can you identify potential areas where the speaker might have rushed or paused awkwardly (based on text structure)?
                3.  **Filler Words:** Identify potential filler words (like "um", "ah", "like", "you know") and suggest alternatives.
                4.  **Confidence and Tone:** Based on the language used, how confident did the speaker sound?
                
                Structure your feedback with clear headings for each section (e.g., "## What Went Well", "## Areas for Improvement").
                Keep the tone encouraging and actionable. Start with a positive observation.

                Transcript:
                "${transcript}"
            `;
            const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
            setFeedback(response.text);
        } catch (e) {
            console.error(e);
            setError("Sorry, I couldn't generate feedback at the moment. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <Card className="w-full max-w-4xl h-[90vh] flex flex-col p-0">
                <header className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700">
                    <div className="flex items-center space-x-3">
                        <MicrophoneIcon className="w-6 h-6 text-rose-500" />
                        <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Presentation Coach</h2>
                    </div>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-2xl font-bold">&times;</button>
                </header>
                
                <main className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex flex-col">
                        <div className="w-full aspect-video bg-neutral-200 dark:bg-neutral-800 rounded-lg overflow-hidden flex items-center justify-center">
                            <video ref={videoRef} autoPlay muted className="w-full h-full object-cover"></video>
                        </div>
                        <div className="mt-4 flex justify-center">
                            <Button onClick={isRecording ? stopRecording : startRecording} size="lg" className="w-48">
                                {isRecording ? 'Stop Recording' : 'Start Practice'}
                            </Button>
                        </div>
                         {error && <p className="text-center text-error mt-4">{error}</p>}
                    </div>

                    <div className="bg-neutral-50 dark:bg-neutral-800/50 p-4 rounded-lg overflow-y-auto">
                        <h3 className="text-lg font-semibold mb-2 flex items-center">
                            <SparklesIcon className="w-5 h-5 mr-2 text-primary-500" />
                            AI Feedback
                        </h3>
                        {isLoading && <p>Generating feedback...</p>}
                        {feedback && <div className="prose prose-sm dark:prose-invert max-w-none text-neutral-600 dark:text-neutral-300">{formatFeedback(feedback)}</div>}
                        {!feedback && !isLoading && !isRecording && <p className="text-sm text-neutral-500">Your feedback will appear here after you finish recording.</p>}
                        {isRecording && <p className="text-sm text-neutral-500">Listening...</p>}
                    </div>
                </main>
            </Card>
            <style>{`.animate-fade-in { animation: fadeIn 0.3s ease-out; } @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
        </div>
    );
};

export default PresentationCoach;