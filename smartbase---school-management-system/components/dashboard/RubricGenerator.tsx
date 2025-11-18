import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { ClipboardDocumentListIcon } from '../icons/ClipboardDocumentListIcon';

const RubricGenerator: React.FC = () => {
  const [assignment, setAssignment] = useState('Research Paper on The Great Gatsby');
  const [criteria, setCriteria] = useState('- Thesis Statement Clarity\n- Evidence and Support\n- Analysis and Interpretation\n- Organization and Structure\n- Grammar and Mechanics');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rubric, setRubric] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!assignment || !criteria) {
      setError('Please fill out all fields.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setRubric(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        You are an experienced educator. Create a 4-point grading rubric for a high school assignment.
        For each criterion, define what constitutes "Exemplary (4)", "Proficient (3)", "Developing (2)", and "Beginning (1)" performance.
        The output should be a well-formatted markdown table.

        Assignment: "${assignment}"
        
        Criteria:
        ${criteria}

        Generate the rubric.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      setRubric(response.text);

    } catch (e) {
      console.error(e);
      setError('Failed to generate rubric. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  // A simple markdown to HTML converter for tables
  const renderRubric = (markdown: string) => {
    const rows = markdown.trim().split('\n').map(row => row.split('|').map(cell => cell.trim()));
    return (
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-neutral-100 dark:bg-neutral-700">
            {rows[0].map((header, i) => <th key={i} className="border dark:border-neutral-600 p-2">{header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.slice(2).map((row, i) => (
            <tr key={i} className="hover:bg-neutral-50 dark:hover:bg-neutral-700/50">
              {row.map((cell, j) => <td key={j} className="border dark:border-neutral-600 p-2 text-sm">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">AI Rubric Generator</h3>
        <div className="grid grid-cols-1 gap-4">
            <Input label="Assignment Title" value={assignment} onChange={e => setAssignment(e.target.value)} />
            <Textarea label="Criteria (one per line)" value={criteria} onChange={e => setCriteria(e.target.value)} rows={5} />
        </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleGenerate} disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Generate Rubric'}
        </Button>
      </div>

      {isLoading && <p className="text-center mt-8">Generating rubric...</p>}
      {error && <p className="text-center text-error mt-8">{error}</p>}

      {rubric && (
        <div className="mt-8 border-t border-neutral-200 dark:border-neutral-700 pt-6 animate-fade-in overflow-x-auto">
            {renderRubric(rubric)}
        </div>
      )}
    </Card>
  );
};

export default RubricGenerator;