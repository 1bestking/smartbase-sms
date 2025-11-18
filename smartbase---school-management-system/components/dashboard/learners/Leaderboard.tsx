import React from 'react';
// FIX: Corrected import path for LeaderboardUser type.
import { LeaderboardUser } from '../../../types';
import Card from '../../ui/Card';
import { TrophyIcon } from '../../icons/TrophyIcon';

interface LeaderboardProps {
  data: LeaderboardUser[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ data }) => {
  const rankColors: { [key: number]: string } = {
    1: 'text-amber-400',
    2: 'text-slate-400',
    3: 'text-amber-600',
  };

  return (
    <Card className="p-6">
      <div className="flex items-center mb-4">
        <TrophyIcon className="w-6 h-6 mr-3 text-primary-500" />
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">Leaderboard</h3>
      </div>
      <ul className="space-y-3">
        {data.map((user) => (
          <li
            key={user.rank}
            className={`flex items-center p-3 rounded-lg transition-all duration-200 ${
              user.isCurrentUser
                ? 'bg-primary-100 dark:bg-primary-900/50 ring-2 ring-primary-500'
                : 'hover:bg-neutral-100 dark:hover:bg-neutral-700/50'
            }`}
          >
            <div className="flex items-center w-1/5">
              <span className={`font-bold text-lg w-8 text-center ${rankColors[user.rank] || 'text-neutral-500 dark:text-neutral-400'}`}>
                {user.rank}
              </span>
              {user.rank <= 3 && <TrophyIcon className={`w-5 h-5 ml-1 ${rankColors[user.rank]}`} />}
            </div>
            <div className="flex items-center w-3/5">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full mr-4 border-2 border-neutral-200 dark:border-neutral-600"
              />
              <span className="font-medium text-neutral-700 dark:text-neutral-200">{user.name}</span>
            </div>
            <div className="w-1/5 text-right font-semibold text-primary-600 dark:text-primary-400">
              {user.score.toLocaleString()} pts
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};

export default Leaderboard;