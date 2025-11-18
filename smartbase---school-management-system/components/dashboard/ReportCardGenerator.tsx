import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { AcademicCapIcon } from '../icons/AcademicCapIcon';
import { studentsData } from '../data/teacherData';

const ReportCardGenerator: React.FC = () => {
  const [studentId, setStudentId] = useState(studentsData[0].id);
  const [strengths, setStrengths] = useState('Excellent analytical skills, active participant in discussions.');
  const [areasForImprovement, setAreasForImprovement] = useState('Needs to show more detailed work in problem-solving steps.');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState<string | null>(null);

  const selectedStudent = studentsData.find(s => s.id === studentId);

  const handleGenerate = async () => {
    if (!selectedStudent || !strengths || !areasForImprovement) {
      setError('Please fill out all fields.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setComment(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are a high school teacher writing a report card comment for a student.
        The tone should be professional, constructive, and encouraging.
        The comment should be a concise paragraph (3-4 sentences).

        Student Name: ${selectedStudent.name}
        Current Grade: ${selectedStudent.overall.toFixed(1)}%
        
        Key Strengths to mention:
        - ${strengths}

        Areas for Improvement:
        - ${areasForImprovement}

        Generate the report card comment.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setComment(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate comment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
       <div className="flex items-start mb-6">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
          <AcademicCapIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Report Card Assistant</h3>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Generate personalized, constructive feedback for student report cards.
          </p>
        </div>
      </div>
      <div className="space-y-4">
        <div>
            <label htmlFor="student-select" className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">Select Student</label>
            <select
                id="student-select"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="block w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            >
                {studentsData.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
        </div>
        <Input label="Student's Strengths" value={strengths} onChange={e => setStrengths(e.target.value)} />
        <Input label="Areas for Improvement" value={areasForImprovement} onChange={e => setAreasForImprovement(e.target.value)} />
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Comment'}
        </Button>
      </div>

      {isLoading && <p className="text-center mt-8">Generating comment...</p>}
      {error && <p className="text-center text-error mt-8">{error}</p>}

      {comment && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in">
          <h4 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">Generated Comment (Editable)</h4>
          <Textarea value={comment} onChange={e => setComment(e.target.value)} rows={5} />
        </div>
      )}
    </Card>
  );
};

export default ReportCardGenerator;