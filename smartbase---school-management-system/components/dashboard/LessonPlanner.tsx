import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { BookOpenIcon } from '../icons/BookOpenIcon';

const LessonPlanner: React.FC = () => {
  const [topic, setTopic] = useState('Introduction to Newton\'s Laws of Motion');
  const [duration, setDuration] = useState('45 minutes');
  const [objectives, setObjectives] = useState('- Define inertia.\n- State Newton\'s three laws.\n- Provide a real-world example for each law.');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lessonPlan, setLessonPlan] = useState<string | null>(null);

  const handleGeneratePlan = async () => {
    if (!topic || !duration || !objectives) {
      setError('Please fill out all fields.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setLessonPlan(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are an expert instructional designer. Create a detailed lesson plan for a high school class.
        The plan should include a timeline, activities, materials needed, and assessment methods.
        The output should be well-structured using markdown.

        Lesson Topic: "${topic}"
        Class Duration: ${duration}
        Learning Objectives:
        ${objectives}

        Generate the lesson plan.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setLessonPlan(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate lesson plan. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start mb-6">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
          <BookOpenIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Lesson Planner</h3>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Generate detailed lesson plans from a few key points.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Lesson Topic" value={topic} onChange={e => setTopic(e.target.value)} />
        <Input label="Class Duration" value={duration} onChange={e => setDuration(e.target.value)} />
        <div className="md:col-span-2">
            <Textarea label="Learning Objectives (one per line)" value={objectives} onChange={e => setObjectives(e.target.value)} rows={4} />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleGeneratePlan} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Lesson Plan'}
        </Button>
      </div>

      {isLoading && <p className="text-center mt-8">Generating lesson plan...</p>}
      {error && <p className="text-center text-error mt-8">{error}</p>}

      {lessonPlan && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in">
             <h4 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">Generated Lesson Plan</h4>
            <div
                className="prose prose-sm dark:prose-invert max-w-none text-neutral-600 dark:text-neutral-300"
                dangerouslySetInnerHTML={{ __html: lessonPlan.replace(/\n/g, '<br />').replace(/##/g, '<strong>').replace(/ \*/g, '<br />*') }}
            />
        </div>
      )}
    </Card>
  );
};

export default LessonPlanner;
