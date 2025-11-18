import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ClipboardDocumentListIcon } from '../icons/ClipboardDocumentListIcon';
import { Quiz } from '../../types';

type DifferentiatedQuizzes = {
  standard: Quiz;
  easier?: Quiz;
  harder?: Quiz;
};

const QuizGenerator: React.FC = () => {
  const [topic, setTopic] = useState('Newton\'s Laws of Motion');
  const [numQuestions, setNumQuestions] = useState(5);
  const [differentiate, setDifferentiate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedQuizzes, setGeneratedQuizzes] = useState<DifferentiatedQuizzes | null>(null);
  const [activeTab, setActiveTab] = useState<'standard' | 'easier' | 'harder'>('standard');

  const handleGenerateQuiz = async () => {
    if (!topic) {
      setError('Please provide a topic.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedQuizzes(null);

    const quizSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        subject: { type: Type.STRING },
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
            },
            required: ["question", "options", "correctAnswer"],
          },
        },
      },
      required: ["title", "subject", "questions"],
    };

    let prompt = '';
    let responseSchema: any = quizSchema;

    if (differentiate) {
      prompt = `Generate a standard, an easier, and a harder version of a ${numQuestions}-question multiple-choice quiz on the topic: "${topic}". The easier version should use simpler vocabulary and more direct questions. The harder version should involve more critical thinking or multi-step problems. Include 4 options and specify the correct answer for each question for all three versions.`;
      responseSchema = {
        type: Type.OBJECT,
        properties: {
          standard: quizSchema,
          easier: quizSchema,
          harder: quizSchema,
        },
        required: ["standard", "easier", "harder"],
      };
    } else {
      prompt = `Generate a ${numQuestions}-question multiple-choice quiz on the topic: "${topic}". Include 4 options and specify the correct answer for each question.`;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });

      const quizData = JSON.parse(response.text);
      if (differentiate) {
        setGeneratedQuizzes(quizData);
      } else {
        setGeneratedQuizzes({ standard: quizData });
      }
      setActiveTab('standard');

    } catch (e) {
      console.error(e);
      setError('Failed to generate quiz. The model might have returned an unexpected format.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderQuizContent = (quiz: Quiz) => (
    <div className="space-y-4">
      {quiz.questions.map((q, index) => (
        <div key={index} className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg">
          <p className="font-semibold">{index + 1}. {q.question}</p>
          <ul className="list-disc ml-6 mt-2 space-y-1 text-sm">
            {q.options.map((opt, i) => (
              <li key={i} className={opt === q.correctAnswer ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>{opt}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <Card className="p-6">
      <div className="flex items-start mb-6">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-3 rounded-lg mr-4">
          <ClipboardDocumentListIcon className="w-8 h-8 text-primary-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">AI Quiz Generator</h3>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Instantly create quizzes on any topic, with differentiated versions.
          </p>
        </div>
      </div>
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="md:col-span-2">
                    <Input label="Quiz Topic" value={topic} onChange={e => setTopic(e.target.value)} />
                </div>
                <Input label="Number of Questions" type="number" value={numQuestions} onChange={e => setNumQuestions(Number(e.target.value))} />
            </div>
            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    id="differentiate-quiz"
                    checked={differentiate}
                    onChange={(e) => setDifferentiate(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                />
                <label htmlFor="differentiate-quiz" className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                    Generate Differentiated Versions (Easier/Harder)
                </label>
            </div>
        </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleGenerateQuiz} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Quiz'}
        </Button>
      </div>

      {isLoading && <p className="text-center mt-8">Generating quiz...</p>}
      {error && <p className="text-center text-error mt-8">{error}</p>}

      {generatedQuizzes && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in">
             <h4 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-4">
                {generatedQuizzes.standard.title}
             </h4>
             {differentiate && (
                <div className="border-b border-neutral-200 dark:border-neutral-700 mb-4">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('standard')} className={`${activeTab === 'standard' ? 'border-primary-500 text-primary-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Standard</button>
                        <button onClick={() => setActiveTab('easier')} className={`${activeTab === 'easier' ? 'border-primary-500 text-primary-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Easier</button>
                        <button onClick={() => setActiveTab('harder')} className={`${activeTab === 'harder' ? 'border-primary-500 text-primary-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>Harder</button>
                    </nav>
                </div>
             )}
            
            {activeTab === 'standard' && renderQuizContent(generatedQuizzes.standard)}
            {activeTab === 'easier' && generatedQuizzes.easier && renderQuizContent(generatedQuizzes.easier)}
            {activeTab === 'harder' && generatedQuizzes.harder && renderQuizContent(generatedQuizzes.harder)}
        </div>
      )}
    </Card>
  );
};

export default QuizGenerator;
