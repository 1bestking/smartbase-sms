import React from 'react';
import { Goal, Grade } from '../../types';
import Card from '../ui/Card';
import { TargetIcon } from '../icons/TargetIcon';

interface GoalTrackerProps {
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
  grades: Grade[];
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ goals, setGoals, grades }) => {
  
  // Suggests a new goal for the lowest-graded subject that doesn't have a goal yet.
  const handleAddGoal = () => {
    // Find the lowest graded subject that doesn't already have a goal.
    const subjectsWithGoals = new Set(goals.map(g => g.subject));
    const lowestGradedSubject = [...grades]
      .filter(g => !subjectsWithGoals.has(g.subject))
      .sort((a, b) => a.overall - b.overall)[0];

    if (!lowestGradedSubject) {
      alert("You've set goals for all your subjects!");
      return;
    }

    const newGoal: Goal = {
        id: `goal-${Date.now()}`,
        title: `Improve in ${lowestGradedSubject.subject}`,
        subject: lowestGradedSubject.subject,
        targetGrade: 85, // A reasonable default target grade
        currentGrade: lowestGradedSubject.overall,
    };
    setGoals(prev => [...prev, newGoal]);
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
            <TargetIcon className="w-6 h-6 mr-3 text-primary-500" />
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">My Goals</h3>
        </div>
        <button onClick={handleAddGoal} className="text-sm font-medium text-primary-600 hover:text-primary-500">+ Add Goal</button>
      </div>
      <ul className="space-y-4">
        {goals.map(goal => {
          const progress = Math.min((goal.currentGrade / goal.targetGrade) * 100, 100);
          return (
            <li key={goal.id}>
              <div className="flex justify-between items-center mb-1 text-sm">
                <span className="font-medium text-neutral-700 dark:text-neutral-200">{goal.title}</span>
                <span className="font-semibold text-neutral-500 dark:text-neutral-400">
                  {goal.currentGrade.toFixed(1)}% / <span className="text-primary-500">{goal.targetGrade}%</span>
                </span>
              </div>
              <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2.5">
                <div 
                  className="bg-primary-500 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default GoalTracker;