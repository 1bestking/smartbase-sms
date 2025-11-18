import React, { useState, useMemo } from 'react';

interface Insight {
    id: string;
    type: 'warning' | 'success' | 'info' | 'alert';
    title: string;
    description: string;
    action?: string;
    icon: string;
}

interface SmartInsightsProps {
    students: any[];
    submissions: any[];
}

export const SmartInsights: React.FC<SmartInsightsProps> = ({ students, submissions }) => {
    const insights = useMemo<Insight[]>(() => {
        const generated: Insight[] = [];

        // Mock AI-generated insights
        generated.push({
            id: '1',
            type: 'warning',
            title: 'Performance Declining',
            description: '5 students showing consistent grade decline over the last 3 terms. Early intervention recommended.',
            action: 'View Students',
            icon: 'trending-down'
        });

        generated.push({
            id: '2',
            type: 'success',
            title: 'Excellent Progress',
            description: 'Mathematics scores improved by 15% this term. Teaching methods are working well!',
            action: 'View Report',
            icon: 'trending-up'
        });

        generated.push({
            id: '3',
            type: 'info',
            title: 'Submission Reminder',
            description: '3 instructors have pending grade submissions due in 2 days.',
            action: 'Send Reminder',
            icon: 'bell'
        });

        generated.push({
            id: '4',
            type: 'alert',
            title: 'Grade Anomaly Detected',
            description: 'Unusual grade distribution in Grade 8B Science. May require review.',
            action: 'Investigate',
            icon: 'alert-triangle'
        });

        return generated;
    }, [students, submissions]);

    const getInsightStyle = (type: Insight['type']) => {
        switch (type) {
            case 'warning':
                return {
                    border: 'border-orange-200',
                    bg: 'bg-gradient-to-br from-orange-50 to-orange-100',
                    icon: 'text-orange-600',
                    button: 'bg-orange-600 hover:bg-orange-700'
                };
            case 'success':
                return {
                    border: 'border-green-200',
                    bg: 'bg-gradient-to-br from-green-50 to-green-100',
                    icon: 'text-green-600',
                    button: 'bg-green-600 hover:bg-green-700'
                };
            case 'info':
                return {
                    border: 'border-blue-200',
                    bg: 'bg-gradient-to-br from-blue-50 to-blue-100',
                    icon: 'text-blue-600',
                    button: 'bg-blue-600 hover:bg-blue-700'
                };
            case 'alert':
                return {
                    border: 'border-red-200',
                    bg: 'bg-gradient-to-br from-red-50 to-red-100',
                    icon: 'text-red-600',
                    button: 'bg-red-600 hover:bg-red-700'
                };
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 flex items-center">
                        <i data-feather="zap" className="w-6 h-6 mr-2 text-yellow-500"></i>
                        Smart Insights
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">AI-powered recommendations and alerts</p>
                </div>
                <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full animate-pulse">
                    AI
                </span>
            </div>

            <div className="space-y-4">
                {insights.map((insight) => {
                    const styles = getInsightStyle(insight.type);
                    return (
                        <div 
                            key={insight.id}
                            className={`${styles.bg} ${styles.border} border-2 p-5 rounded-xl transition-all duration-300 hover:shadow-lg animate-slideUp`}>
                            <div className="flex items-start">
                                <div className={`${styles.icon} mr-4 flex-shrink-0`}>
                                    <i data-feather={insight.icon} className="w-6 h-6"></i>
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-slate-800 mb-1">{insight.title}</h3>
                                    <p className="text-sm text-slate-600 mb-3">{insight.description}</p>
                                    {insight.action && (
                                        <button className={`${styles.button} text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all transform hover:scale-105 shadow-md`}>
                                            {insight.action}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

interface PredictiveAlert {
    studentId: string;
    studentName: string;
    prediction: string;
    confidence: number;
    recommendation: string;
}

interface PredictiveAlertsProps {
    students: any[];
}

export const PredictiveAlerts: React.FC<PredictiveAlertsProps> = ({ students }) => {
    const alerts = useMemo<PredictiveAlert[]>(() => {
        return [
            {
                studentId: 'STU001',
                studentName: 'Alex Johnson',
                prediction: 'At risk of failing Math next term',
                confidence: 85,
                recommendation: 'Schedule tutoring sessions and increase homework support'
            },
            {
                studentId: 'STU002',
                studentName: 'Sarah Williams',
                prediction: 'Expected to achieve honors in Science',
                confidence: 92,
                recommendation: 'Consider advanced placement or enrichment programs'
            }
        ];
    }, [students]);

    return (
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl shadow-lg border-2 border-purple-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                <i data-feather="target" className="w-6 h-6 mr-2 text-purple-600"></i>
                Predictive Student Alerts
            </h3>
            
            <div className="space-y-4">
                {alerts.map((alert) => (
                    <div key={alert.studentId} className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-bold text-slate-800">{alert.studentName}</h4>
                            <div className="flex items-center">
                                <span className="text-xs font-semibold text-slate-600 mr-2">Confidence:</span>
                                <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full ${alert.confidence > 80 ? 'bg-green-500' : 'bg-orange-500'}`}
                                        style={{ width: `${alert.confidence}%` }}
                                    ></div>
                                </div>
                                <span className="ml-2 text-sm font-bold text-slate-700">{alert.confidence}%</span>
                            </div>
                        </div>
                        <p className="text-sm text-slate-700 mb-2">
                            <span className="font-semibold">Prediction:</span> {alert.prediction}
                        </p>
                        <p className="text-sm text-blue-700 bg-blue-50 p-3 rounded-lg">
                            <i data-feather="lightbulb" className="w-4 h-4 inline mr-1"></i>
                            <span className="font-semibold">Recommendation:</span> {alert.recommendation}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

interface AutoCompleteProps {
    placeholder: string;
    suggestions: string[];
    onSelect: (value: string) => void;
}

export const SmartAutoComplete: React.FC<AutoCompleteProps> = ({ placeholder, suggestions, onSelect }) => {
    const [input, setInput] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const filteredSuggestions = useMemo(() => {
        if (!input) return [];
        return suggestions.filter(s => 
            s.toLowerCase().includes(input.toLowerCase())
        ).slice(0, 5);
    }, [input, suggestions]);

    const handleSelect = (value: string) => {
        setInput(value);
        onSelect(value);
        setShowSuggestions(false);
    };

    return (
        <div className="relative">
            <div className="relative">
                <i data-feather="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"></i>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => {
                        setInput(e.target.value);
                        setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder={placeholder}
                    className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all outline-none"
                />
                {input && (
                    <button 
                        onClick={() => {
                            setInput('');
                            setShowSuggestions(false);
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                        <i data-feather="x" className="w-5 h-5"></i>
                    </button>
                )}
            </div>

            {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white border-2 border-purple-200 rounded-xl shadow-2xl z-20 overflow-hidden animate-slideDown">
                    {filteredSuggestions.map((suggestion, index) => (
                        <button
                            key={index}
                            onClick={() => handleSelect(suggestion)}
                            className="w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors flex items-center group">
                            <i data-feather="corner-down-right" className="w-4 h-4 text-purple-600 mr-2 opacity-0 group-hover:opacity-100 transition-opacity"></i>
                            <span className="text-slate-700 font-medium">{suggestion}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
