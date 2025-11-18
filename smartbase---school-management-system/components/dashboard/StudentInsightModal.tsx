
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
// FIX: Corrected import path for Student type.
import { Student } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { LightBulbIcon } from '../icons/LightBulbIcon';

interface StudentInsightModalProps {
  student: Student;
  onClose: () => void;
  isOpen: boolean;
}

const StudentInsightModal: React.FC<StudentInsightModalProps> = ({ student, onClose, isOpen }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insight, setInsight] = useState<string | null>(null);

  const handleGenerateInsight = async () => {
    setIsLoading(true);
    setError(null);
    setInsight(null);

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
            Analyze the following student's performance data and provide a concise, actionable insight for their teacher in 2-3 bullet points.
            The insight should identify one key strength and one area for growth, and suggest a specific action the teacher could take.
            The tone should be professional and constructive.

            Student Data:
            - Name: ${student.name}
            - Overall Grade: ${student.overall.toFixed(1)}%
            - Status: "${student.performanceStatus}"
            - Assignment Score (weighted 30%): ${student.grades.assignment}
            - Midterm Score (weighted 30%): ${student.grades.midterm}
            - Final Exam Score (weighted 40%): ${student.grades.final}

            Generate the teacher-facing insight based on this data.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        setInsight(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate insight. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatInsight = (text: string) => {
    return text.split('* ').filter(line => line.trim() !== '').map((line, index) => (
      <li key={index} className="flex items-start space-x-3">
        <span className="flex-shrink-0 h-2 w-2 rounded-full bg-primary-500 mt-2"></span>
        <span>{line.trim()}</span>
      </li>
    ));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <Card className="w-full max-w-lg p-0">
        <header className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center space-x-3">
            <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full" />
            <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">{student.name}'s Performance</h2>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 text-2xl font-bold">&times;</button>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div className="bg-neutral-100 dark:bg-neutral-800/50 p-3 rounded-lg">
                <p className="text-neutral-500 dark:text-neutral-400">Overall Score</p>
                <p className="font-bold text-xl text-neutral-800 dark:text-neutral-100">{student.overall.toFixed(1)}%</p>
            </div>
            <div className="bg-neutral-100 dark:bg-neutral-800/50 p-3 rounded-lg">
                <p className="text-neutral-500 dark:text-neutral-400">Status</p>
                {/* FIX: Use performanceStatus to display the student's academic status. */}
                <p className="font-bold text-xl text-neutral-800 dark:text-neutral-100">{student.performanceStatus}</p>
            </div>
          </div>
          
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4">
             <h4 className="font-semibold text-neutral-700 dark:text-neutral-300 mb-3 flex items-center">
                <LightBulbIcon className="w-5 h-5 mr-2 text-amber-500" />
                AI-Generated Insight
            </h4>
            {isLoading && <p className="text-center text-neutral-500 dark:text-neutral-400">Analyzing performance data...</p>}
            {error && <p className="text-center text-error bg-red-50 dark:bg-red-900/50 p-2 rounded-md">{error}</p>}
            {insight && (
                <ul className="space-y-2 text-neutral-600 dark:text-neutral-300">
                    {formatInsight(insight)}
                </ul>
            )}
            {!insight && !isLoading && <p className="text-sm text-center text-neutral-500 dark:text-neutral-400 p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg">Click the button below to generate an actionable insight into this student's performance.</p>}
          </div>
        </main>
        
        <footer className="p-4 bg-neutral-50 dark:bg-neutral-800/50 border-t border-neutral-200 dark:border-neutral-700 flex justify-end">
            <Button onClick={handleGenerateInsight} disabled={isLoading}>
                {isLoading ? 'Generating...' : (insight ? 'Regenerate Insight' : 'Generate AI Insight')}
            </Button>
        </footer>
      </Card>
      <style>{`
          .animate-fade-in { animation: fadeIn 0.3s ease-out; }
          @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
};

export default StudentInsightModal;