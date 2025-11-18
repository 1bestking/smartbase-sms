import React from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface GradeChartProps {
    type: 'line' | 'bar' | 'pie' | 'radar';
    data: any[];
    title: string;
    description?: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export const GradeChart: React.FC<GradeChartProps> = ({ type, data, title, description }) => {
    const renderChart = () => {
        switch (type) {
            case 'line':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="name" stroke="#64748b" />
                            <YAxis stroke="#64748b" />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: '#fff', 
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }} 
                            />
                            <Legend />
                            <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                );
            case 'bar':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="name" stroke="#64748b" />
                            <YAxis stroke="#64748b" />
                            <Tooltip 
                                contentStyle={{ 
                                    backgroundColor: '#fff', 
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }} 
                            />
                            <Legend />
                            <Bar dataKey="score" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );
            case 'pie':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                );
            case 'radar':
                return (
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart data={data}>
                            <PolarGrid stroke="#e2e8f0" />
                            <PolarAngleAxis dataKey="subject" stroke="#64748b" />
                            <PolarRadiusAxis stroke="#64748b" />
                            <Radar name="Performance" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                            <Tooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                );
            default:
                return null;
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100">
            <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-800 flex items-center">
                    <i data-feather="bar-chart-2" className="w-5 h-5 mr-2 text-blue-600"></i>
                    {title}
                </h3>
                {description && (
                    <p className="text-sm text-slate-600 mt-1">{description}</p>
                )}
            </div>
            {data.length === 0 ? (
                <div className="text-center py-12 text-slate-500">
                    <i data-feather="inbox" className="w-12 h-12 mx-auto mb-3 text-slate-400"></i>
                    <p>No data available for visualization</p>
                </div>
            ) : (
                renderChart()
            )}
        </div>
    );
};

interface PerformanceMetricsProps {
    average: number;
    highest: number;
    lowest: number;
    trend: 'up' | 'down' | 'stable';
}

export const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ average, highest, lowest, trend }) => {
    const getTrendIcon = () => {
        switch (trend) {
            case 'up': return 'trending-up';
            case 'down': return 'trending-down';
            default: return 'minus';
        }
    };

    const getTrendColor = () => {
        switch (trend) {
            case 'up': return 'text-green-600';
            case 'down': return 'text-red-600';
            default: return 'text-slate-600';
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
                <p className="text-sm font-semibold text-blue-700 mb-1">Average Score</p>
                <p className="text-3xl font-bold text-blue-900">{average.toFixed(1)}%</p>
                <div className={`flex items-center mt-2 ${getTrendColor()}`}>
                    <i data-feather={getTrendIcon()} className="w-4 h-4 mr-1"></i>
                    <span className="text-xs font-semibold">{trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}</span>
                </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                <p className="text-sm font-semibold text-green-700 mb-1">Highest Score</p>
                <p className="text-3xl font-bold text-green-900">{highest.toFixed(1)}%</p>
                <i data-feather="arrow-up" className="w-4 h-4 text-green-600 mt-2"></i>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
                <p className="text-sm font-semibold text-orange-700 mb-1">Lowest Score</p>
                <p className="text-3xl font-bold text-orange-900">{lowest.toFixed(1)}%</p>
                <i data-feather="arrow-down" className="w-4 h-4 text-orange-600 mt-2"></i>
            </div>
        </div>
    );
};
