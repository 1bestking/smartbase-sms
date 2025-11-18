import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { studentsData } from '../data/teacherData';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { ExclamationTriangleIcon } from '../icons/ExclamationTriangleIcon';

interface EarlyWarningWidgetProps {
    selectedGrade: number;
}

const EarlyWarningWidget: React.FC<EarlyWarningWidgetProps> = ({ selectedGrade }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<string | null>(null);

    const handleAnalysis = async () => {
        setIsLoading(true);
        setError(null);
        setAnalysis(null);

        const studentsInClass = studentsData.filter(s => s.grade === selectedGrade);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
                You are a helpful teaching assistant AI. Analyze the performance data for the following students in Grade ${selectedGrade}.
                Identify students who are "At Risk" or "Needs Attention".
                Also, identify any students whose performance has significantly dropped, even if they are still "On Track".
                Provide a concise summary in 2-3 bullet points. For each point, name the student and the specific concern.
                If there are no concerns, state that the class is performing well.

                Student Data:
                ${JSON.stringify(studentsInClass, ['name', 'performanceStatus', 'overall', 'grades'], 2)}

                Generate the summary.
            `;
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
            });

            setAnalysis(response.text);

        } catch (e) {
            console.error(e);
            setError("Failed to analyze student data. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const formatAnalysis = (text: string) => {
        return text.split('* ').filter(line => line.trim() !== '').map((line, index) => (
            <li key={index} className="flex items-start space-x-3 p-2 rounded-md hover:bg-neutral-200/50 dark:hover:bg-neutral-700/50">
                <ExclamationTriangleIcon className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>{line.trim()}</span>
            </li>
        ));
    };

    return (
        <Card className="p-6">
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
                        <ExclamationTriangleIcon className="w-6 h-6 mr-3 text-amber-500" />
                        AI Early Warning System
                    </h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">
                        Identify students who may need additional support.
                    </p>
                </div>
                <Button onClick={handleAnalysis} disabled={isLoading}>
                    {isLoading ? 'Analyzing...' : `Analyze Grade ${selectedGrade}`}
                </Button>
            </div>
            <div className="mt-4 border-t border-neutral-200 dark:border-neutral-700 pt-4">
                {isLoading && <p>Analyzing performance data...</p>}
                {error && <p className="text-error">{error}</p>}
                {analysis ? (
                    <ul className="space-y-1 text-neutral-700 dark:text-neutral-200">
                        {formatAnalysis(analysis)}
                    </ul>
                ) : (
                    <p className="text-center text-neutral-500 dark:text-neutral-400 py-4">
                        Click the button to generate a performance analysis for your class.
                    </p>
                )}
            </div>
        </Card>
    );
};

export default EarlyWarningWidget;
