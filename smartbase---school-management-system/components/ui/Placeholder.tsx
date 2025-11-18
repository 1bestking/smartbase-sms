import React from 'react';
import Card from './Card';
import { WrenchScrewdriverIcon } from '../icons/WrenchScrewdriverIcon';

const Placeholder: React.FC<{ title: string }> = ({ title }) => (
    <Card className="p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-primary-100 dark:bg-primary-900/50 p-4 rounded-full mb-4">
            <WrenchScrewdriverIcon className="w-12 h-12 text-primary-500" />
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">{title}</h2>
        <p className="text-neutral-500 dark:text-neutral-400 mt-2 max-w-md">
            This feature is part of the SMARTBASE build plan and is currently under construction. Please check back soon for updates.
        </p>
    </Card>
);

export default Placeholder;
