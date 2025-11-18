
import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { PersonalTask } from '../../types';
import { personalTasksData } from '../data/personalTasksData';
import { ClipboardDocumentListIcon } from '../icons/ClipboardDocumentListIcon';
import { PlusIcon } from '../icons/PlusIcon';
import { TrashIcon } from '../icons/TrashIcon';

const PersonalTasks: React.FC = () => {
  const [tasks, setTasks] = useState<PersonalTask[]>(personalTasksData);
  const [newTaskText, setNewTaskText] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    const newTask: PersonalTask = {
      id: `task-${Date.now()}`,
      text: newTaskText,
      completed: false,
    };
    setTasks([newTask, ...tasks]);
    setNewTaskText('');
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };

  return (
    <Card className="p-6 h-full flex flex-col">
      <div className="flex items-center mb-4">
        <ClipboardDocumentListIcon className="w-6 h-6 mr-3 text-primary-500" />
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">My Tasks</h3>
      </div>
      <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
        <Input 
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          placeholder="Add a new task..."
          className="flex-grow"
        />
        <Button type="submit" variant="secondary" size="sm" className="px-3">
          <PlusIcon className="w-5 h-5" />
        </Button>
      </form>
      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
        <ul className="space-y-2">
          {tasks.map(task => (
            <li 
              key={task.id} 
              className="flex items-center p-2 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-700/50"
            >
              <input 
                type="checkbox"
                checked={task.completed}
                onChange={() => handleToggleTask(task.id)}
                className="h-5 w-5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
              />
              <span className={`ml-3 flex-grow text-sm ${task.completed ? 'line-through text-neutral-400 dark:text-neutral-500' : 'text-neutral-700 dark:text-neutral-200'}`}>
                {task.text}
              </span>
              <Button variant="ghost" size="sm" className="px-2" onClick={() => handleDeleteTask(task.id)}>
                <TrashIcon className="w-4 h-4 text-neutral-400 hover:text-red-500" />
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
};

export default PersonalTasks;
