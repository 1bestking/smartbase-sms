import React from 'react';
// FIX: Corrected import path for AnalyticsData type.
import { AnalyticsData } from '../../../types';
import Card from '../../ui/Card';
import { ChartBarIcon } from '../../icons/ChartBarIcon';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface QuizAnalyticsProps {
  data: AnalyticsData;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 dark:bg-neutral-800/80 backdrop-blur-sm p-2 border border-neutral-300 dark:border-neutral-600 rounded-lg shadow-lg">
        <p className="label font-bold text-neutral-800 dark:text-neutral-100">{`${label}`}</p>
        <p className="intro text-primary-600 dark:text-primary-400">{`Score : ${payload[0].value}`}</p>
      </div>
    );
  }

  return null;
};


const QuizAnalytics: React.FC<QuizAnalyticsProps> = ({ data }) => {
  const tickColor = 'rgb(148, 163, 184)'; // Corresponds to neutral-400 for better dark mode visibility

  return (
    <Card className="p-6">
       <div className="flex items-center mb-4">
        <ChartBarIcon className="w-6 h-6 mr-3 text-primary-500" />
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Quiz Analytics</h3>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h4 className="font-semibold mb-2 text-neutral-700 dark:text-neutral-200">Performance by Subject</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.performanceBySubject} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                <XAxis dataKey="subject" tick={{ fill: tickColor, fontSize: 12 }} />
                <YAxis tick={{ fill: tickColor, fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(14, 165, 233, 0.1)' }} />
                <Bar dataKey="score" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-2 text-neutral-700 dark:text-neutral-200">Skills Breakdown</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.skillsBreakdown}>
                <PolarGrid stroke="rgba(128, 128, 128, 0.2)"/>
                <PolarAngleAxis dataKey="skill" tick={{ fill: tickColor, fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Skills" dataKey="value" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.6} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default QuizAnalytics;