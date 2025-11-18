import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Assignment, Grade } from '../../types';
import Card from '../ui/Card';
import { SparklesIcon } from '../icons/SparklesIcon';

interface TodaysFocusWidgetProps {
  assignments: Assignment[];
  grades: Grade[];
}

const TodaysFocusWidget: React.FC<TodaysFocusWidgetProps> = ({ assignments, grades }) => {
  const [focus, setFocus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateFocus = async () => {
      setIsLoading(true);
      setError(null);

      const upcomingAssignments = assignments.filter(a => a.status === 'Pending' || a.status === 'Submitted');

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
          You are a friendly and encouraging student advisor. Based on the student's data below, provide 2-3 brief, actionable priorities for today.
          The tone should be positive and helpful. Focus on upcoming deadlines and subjects where grades are lower.
          The output should be a simple list using asterisks. Do not include a title or any introductory text.

          Upcoming Assignments:
          ${JSON.stringify(upcomingAssignments, null, 2)}

          Recent Grades:
          ${JSON.stringify(grades, null, 2)}

          What should be the student's main focus today?
        `;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });

        setFocus(response.text);

      } catch (e) {
        console.error(e);
        setError('Could not generate focus points right now. Try focusing on your next deadline!');
      } finally {
        setIsLoading(false);
      }
    };

    generateFocus();
  }, [assignments, grades]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4"></div>
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2"></div>
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-5/6"></div>
        </div>
      );
    }
    if (error) {
      return <p className="text-amber-600 dark:text-amber-400">{error}</p>;
    }
    if (focus) {
      return (
        <ul className="space-y-2">
          {focus.split('*').filter(item => item.trim()).map((item, index) => (
            <li key={index} className="flex items-start">
              <span className="text-primary-500 mr-3 mt-1">&#10003;</span>
              <span>{item.trim()}</span>
            </li>
          ))}
        </ul>
      );
    }
    return null;
  };

  return (
    <Card className="p-6">
      <div className="flex items-center mb-4">
        <SparklesIcon className="w-6 h-6 mr-3 text-primary-500" />
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Today's Focus</h3>
      </div>
      <div className="text-neutral-600 dark:text-neutral-300">
        {renderContent()}
      </div>
    </Card>
  );
};

export default TodaysFocusWidget;