import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { studentsData } from '../data/teacherData';
import { teacherRosterData } from '../data/adminData';
import Card from '../ui/Card';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { SparklesIcon } from '../icons/SparklesIcon';

const AdminInsights: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insight, setInsight] = useState<string | null>(null);

  const examplePrompts = [
    'Identify students who are "At Risk" but have high assignment scores.',
    'Which teacher has the most students "On Track"?',
    'Provide a performance summary for students with "Needs Attention" status.',
    'Are there any correlations between teacher years of service and student performance?',
  ];

  const handleGenerateInsight = async (promptQuery: string) => {
    setIsLoading(true);
    setError(null);
    setInsight(null);
    setQuery(promptQuery);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const studentDataString = JSON.stringify(studentsData, null, 2);
      const teacherDataString = JSON.stringify(teacherRosterData, null, 2);

      const prompt = `
        As a school data analyst, analyze the following data and answer the user's query.
        Provide a concise, well-structured summary with clear headings and bullet points if applicable.

        User Query: "${promptQuery}"

        Here is the student data:
        ${studentDataString}

        Here is the teacher data:
        ${teacherDataString}
      `;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setInsight(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate insights. The model may be unavailable or the query could not be processed.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const formatInsight = (text: string) => {
    return text
      .split('\n')
      .map((line, index) => {
        line = line.trim();
        if (line.startsWith('* ')) {
          return <li key={index} className="ml-5 list-disc">{line.substring(2)}</li>;
        }
        if (line.startsWith('##')) {
            return <h4 key={index} className="text-lg font-semibold mt-4 mb-2">{line.substring(2).trim()}</h4>
        }
        if (line.startsWith('**') && line.endsWith('**')) {
            return <strong key={index}>{line.substring(2, line.length - 2)}</strong>;
        }
        if (line.length > 0) {
            return <p key={index} className="mb-2">{line}</p>;
        }
        return null;
      })
      .filter(Boolean);
  };


  return (
    <Card className="p-6">
      <div className="flex items-start mb-6">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
          <SparklesIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI-Powered School Insights</h3>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Ask questions about school data and get instant, summarized reports.
          </p>
        </div>
      </div>

      <div className="mb-4">
        <Textarea
          id="insight-query"
          label="Your question"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g., Which subjects have the highest average student performance?"
        />
      </div>
      
      <div className="flex flex-wrap gap-2 mb-6">
        {examplePrompts.map((prompt, i) => (
            <Button key={i} variant="secondary" size="sm" onClick={() => handleGenerateInsight(prompt)}>
                {prompt}
            </Button>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => handleGenerateInsight(query)} disabled={isLoading || !query}>
          {isLoading ? 'Analyzing...' : 'Generate Insight'}
        </Button>
      </div>

      {isLoading && (
        <div className="text-center mt-6 p-4 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
            <p className="text-primary-600 dark:text-primary-400">Analyzing data, please wait...</p>
        </div>
      )}
      {error && (
        <div className="text-center text-error mt-6 p-4 bg-red-50 dark:bg-red-900/50 rounded-lg">{error}</div>
      )}

      {insight && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in">
          <h4 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">Generated Report</h4>
          <div className="prose prose-sm dark:prose-invert max-w-none text-neutral-600 dark:text-neutral-300">
             {formatInsight(insight)}
          </div>
        </div>
      )}
    </Card>
  );
};

export default AdminInsights;
