import React from 'react';
import { Resource } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { LinkIcon } from '../icons/LinkIcon';

interface ParentResourcesProps {
    resources: Resource[];
}

const ParentResources: React.FC<ParentResourcesProps> = ({ resources }) => {
    return (
        <Card className="p-6">
             <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center mb-4">
                <BookOpenIcon className="w-6 h-6 mr-3 text-primary-500" />
                Parent Resources
            </h2>
            <ul className="space-y-3">
                {resources.map(resource => (
                <li key={resource.id} className="flex items-center p-3 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-700/50 transition-colors">
                    <div className={`p-2 rounded-lg mr-4 ${resource.type === 'file' ? 'bg-emerald-100 dark:bg-emerald-900/50' : 'bg-indigo-100 dark:bg-indigo-900/50'}`}>
                        {resource.type === 'file' ? <DocumentArrowDownIcon className="w-6 h-6 text-emerald-500" /> : <LinkIcon className="w-6 h-6 text-indigo-500" />}
                    </div>
                    <div className="flex-1">
                    <p className="font-semibold text-neutral-800 dark:text-neutral-100">{resource.title}</p>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">{resource.subject}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                    <Button variant="secondary" size="sm">
                        {resource.type === 'file' ? 'Download' : 'Open Link'}
                    </Button>
                    </div>
                </li>
                ))}
            </ul>
        </Card>
    );
};

export default ParentResources;
