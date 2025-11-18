import React from 'react';

export const CogIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 20V10" />
        <path d="M12 20l4-4" />
        <path d="M12 20l-4-4" />
        <path d="M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0z" />
        <path d="M4 12h16" />
    </svg>
);
