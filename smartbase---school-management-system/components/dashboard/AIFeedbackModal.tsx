import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Textarea from '../ui/Textarea';

interface AIFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  grade?: number;
  onApplyFeedback: (feedback: string) => void;
}

const AIFeedbackModal: React.FC<AIFeedbackModalProps> = ({ isOpen, onClose, studentName, grade, onApplyFeedback }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (isOpen && grade !== undefined) {
      generateFeedback();
    } else {
        setFeedback('');
        setError(null);
    }
  }, [isOpen, grade]);

  const generateFeedback = async () => {
    if (grade === undefined) return;
    setIsLoading(true);
    setError(null);
    setFeedback('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are a high school teacher providing feedback on an assignment.
        The feedback should be constructive, encouraging, and specific.
        The tone should be professional and supportive.
        Generate a 2-3 sentence feedback comment.

        Student Name: ${studentName}
        Grade Received: ${grade}%

        Based on the grade, generate an appropriate feedback comment.
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setFeedback(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate feedback. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleApply = () => {
    onApplyFeedback(feedback);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`AI Feedback for ${studentName}`}>
      <div>
        <p className="text-sm mb-4">
          Generated feedback based on a grade of <strong>{grade}%</strong>. You can edit the text before applying.
        </p>
        
        {isLoading && <p>Generating feedback...</p>}
        {error && <p className="text-error">{error}</p>}
        
        <Textarea
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
          rows={5}
          disabled={isLoading}
        />

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleApply} disabled={isLoading || !feedback}>
            Apply Feedback
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AIFeedbackModal;
