import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface TourStep {
    id: string;
    title: string;
    description: string;
    target?: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
}

const tourSteps: TourStep[] = [
    {
        id: 'welcome',
        title: 'Welcome to Academics! 🎓',
        description: "Let's take a quick tour of the amazing features we've built for you.",
    },
    {
        id: 'dashboard',
        title: 'Dashboard Overview',
        description: 'View comprehensive analytics, performance trends, and smart insights powered by AI.',
    },
    {
        id: 'templates',
        title: 'Spreadsheet Templates',
        description: 'Create and manage grade sheet templates. Assign them to instructors with just a click!',
    },
    {
        id: 'designer',
        title: 'Visual Designer',
        description: 'Design beautiful grade sheets with our intuitive drag-and-drop interface.',
    },
    {
        id: 'bulk-upload',
        title: 'Bulk Operations',
        description: 'Upload grades in bulk using Excel or CSV files. Save time with our smart import tool!',
    },
    {
        id: 'shortcuts',
        title: 'Keyboard Shortcuts',
        description: 'Press Ctrl+/ to view all keyboard shortcuts. Navigate faster with hotkeys!',
    },
    {
        id: 'dark-mode',
        title: 'Dark Mode',
        description: 'Toggle dark mode anytime using the button in the top-right corner. Easy on the eyes!',
    },
    {
        id: 'complete',
        title: "You're All Set! 🚀",
        description: 'Start managing grades efficiently. Need help? Press Ctrl+/ for shortcuts or check the docs.',
    },
];

export const OnboardingTour: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [showTour, setShowTour] = useState(false);

    useEffect(() => {
        // Check if user has seen the tour
        const hasSeenTour = localStorage.getItem('academicsTourCompleted');
        if (!hasSeenTour) {
            // Delay showing tour slightly for better UX
            setTimeout(() => setShowTour(true), 1000);
        }
    }, []);

    const handleNext = () => {
        if (currentStep < tourSteps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            completeTour();
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSkip = () => {
        completeTour();
        toast("You can restart the tour anytime from settings!", {
            icon: 'ℹ️',
        });
    };

    const completeTour = () => {
        localStorage.setItem('academicsTourCompleted', 'true');
        setShowTour(false);
        toast.success('Tour completed! Enjoy using Academics! 🎉');
    };

    const step = tourSteps[currentStep];
    const progress = ((currentStep + 1) / tourSteps.length) * 100;

    if (!showTour) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
            {/* Spotlight effect */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
            </div>

            {/* Tour Card */}
            <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-lg animate-scaleIn">
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 right-0 h-2 bg-slate-200 dark:bg-slate-700 rounded-t-3xl overflow-hidden">
                    <div 
                        className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    ></div>
                </div>

                {/* Step Counter */}
                <div className="flex items-center justify-between mb-6 mt-4">
                    <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                        Step {currentStep + 1} of {tourSteps.length}
                    </span>
                    <button 
                        onClick={handleSkip}
                        className="text-sm font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors">
                        Skip Tour
                    </button>
                </div>

                {/* Icon */}
                <div className="flex justify-center mb-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full blur-xl opacity-50 animate-pulse"></div>
                        <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 p-6 rounded-full">
                            {currentStep === 0 && <i data-feather="star" className="w-12 h-12 text-white"></i>}
                            {currentStep === 1 && <i data-feather="bar-chart-2" className="w-12 h-12 text-white"></i>}
                            {currentStep === 2 && <i data-feather="layout" className="w-12 h-12 text-white"></i>}
                            {currentStep === 3 && <i data-feather="edit-3" className="w-12 h-12 text-white"></i>}
                            {currentStep === 4 && <i data-feather="upload-cloud" className="w-12 h-12 text-white"></i>}
                            {currentStep === 5 && <i data-feather="command" className="w-12 h-12 text-white"></i>}
                            {currentStep === 6 && <i data-feather="moon" className="w-12 h-12 text-white"></i>}
                            {currentStep === 7 && <i data-feather="check-circle" className="w-12 h-12 text-white"></i>}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">
                        {step.title}
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-300">
                        {step.description}
                    </p>
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center gap-4">
                    <button
                        onClick={handlePrevious}
                        disabled={currentStep === 0}
                        className="px-6 py-3 bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-semibold rounded-xl hover:bg-slate-300 dark:hover:bg-slate-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105">
                        <i data-feather="arrow-left" className="w-5 h-5 inline mr-2"></i>
                        Previous
                    </button>

                    <button
                        onClick={handleNext}
                        className="flex-1 px-8 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg">
                        {currentStep === tourSteps.length - 1 ? (
                            <>
                                Get Started
                                <i data-feather="check" className="w-5 h-5 inline ml-2"></i>
                            </>
                        ) : (
                            <>
                                Next
                                <i data-feather="arrow-right" className="w-5 h-5 inline ml-2"></i>
                            </>
                        )}
                    </button>
                </div>

                {/* Dots Indicator */}
                <div className="flex justify-center gap-2 mt-6">
                    {tourSteps.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentStep(index)}
                            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                                index === currentStep 
                                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 w-8' 
                                    : 'bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500'
                            }`}
                            aria-label={`Go to step ${index + 1}`}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

// Tooltip Component for inline hints
interface TooltipProps {
    content: string;
    children: React.ReactNode;
    position?: 'top' | 'bottom' | 'left' | 'right';
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children, position = 'top' }) => {
    const [show, setShow] = useState(false);

    const positionClasses = {
        top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
        left: 'right-full top-1/2 -translate-y-1/2 mr-2',
        right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    };

    return (
        <div 
            className="relative inline-block"
            onMouseEnter={() => setShow(true)}
            onMouseLeave={() => setShow(false)}
            onFocus={() => setShow(true)}
            onBlur={() => setShow(false)}>
            {children}
            {show && (
                <div className={`absolute ${positionClasses[position]} z-50 animate-fadeIn`}>
                    <div className="bg-slate-900 dark:bg-slate-700 text-white text-sm font-medium px-3 py-2 rounded-lg shadow-xl whitespace-nowrap">
                        {content}
                        <div className={`absolute w-2 h-2 bg-slate-900 dark:bg-slate-700 transform rotate-45 ${
                            position === 'top' ? 'bottom-[-4px] left-1/2 -translate-x-1/2' :
                            position === 'bottom' ? 'top-[-4px] left-1/2 -translate-x-1/2' :
                            position === 'left' ? 'right-[-4px] top-1/2 -translate-y-1/2' :
                            'left-[-4px] top-1/2 -translate-y-1/2'
                        }`}></div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Quick tip notification component
export const showQuickTip = (message: string, icon?: string) => {
    toast(message, {
        icon: icon || '💡',
        duration: 4000,
        style: {
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: '#fff',
            fontWeight: 600,
            borderRadius: '12px',
            padding: '16px',
        },
    });
};
