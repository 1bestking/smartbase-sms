import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { EnvelopeIcon } from '../icons/EnvelopeIcon';

const ParentCommunicator: React.FC = () => {
  const [studentName, setStudentName] = useState('Sophia Miller');
  const [topic, setTopic] = useState('Positive update on class participation');
  const [points, setPoints] = useState('- Increased engagement in class discussions.\n- Excellent work on the recent lab report.\n- A pleasure to have in class.');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!studentName || !topic || !points) {
      setError('Please fill out all fields.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setDraft(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are a caring and professional high school teacher. Draft an email to a parent.
        The tone should be professional, encouraging, and clear.
        
        Student's Name: ${studentName}
        Topic of Email: "${topic}"
        Key Points to Include:
        ${points}

        Generate the full email draft, including a subject line and closing.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setDraft(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to draft email. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start mb-6">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
          <EnvelopeIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Parent Communicator</h3>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Draft professional emails to parents in seconds.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Student's Name" value={studentName} onChange={e => setStudentName(e.target.value)} />
        <Input label="Topic of Email" value={topic} onChange={e => setTopic(e.target.value)} />
        <div className="md:col-span-2">
            <Textarea label="Key Points (one per line)" value={points} onChange={e => setPoints(e.target.value)} rows={4} />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Drafting...' : 'Generate Email Draft'}
        </Button>
      </div>

      {isLoading && <p className="text-center mt-8">Generating draft...</p>}
      {error && <p className="text-center text-error mt-8">{error}</p>}

      {draft && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in">
          <h4 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">Generated Draft (Editable)</h4>
          <Textarea value={draft} onChange={e => setDraft(e.target.value)} rows={12} />
        </div>
      )}
    </Card>
  );
};

export default ParentCommunicator;