import React, { useState } from 'react';
import { CanvasElement } from '../../../../types/academics';

interface ComponentLibraryProps {
  onAddComponents: (elements: CanvasElement[]) => void;
}

interface ComponentTemplate {
  id: string;
  name: string;
  description: string;
  icon: JSX.Element;
  category: 'header' | 'table' | 'footer' | 'card' | 'layout';
  elements: CanvasElement[];
  preview?: string;
}

export const ComponentLibrary: React.FC<ComponentLibraryProps> = ({ onAddComponents }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const componentTemplates: ComponentTemplate[] = [
    {
      id: 'school-header',
      name: 'School Header',
      description: 'Professional header with school name, logo placeholder, and address',
      category: 'header',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      elements: [
        {
          id: `text-${Date.now()}-1`,
          type: 'text',
          x: 50,
          y: 30,
          width: 700,
          height: 40,
          content: 'SCHOOL NAME',
          fontSize: 28,
          fontWeight: 700,
          color: '#1E3A8A',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-2`,
          type: 'text',
          x: 50,
          y: 75,
          width: 700,
          height: 25,
          content: 'Address Line 1, City, State - PIN',
          fontSize: 14,
          fontWeight: 400,
          color: '#64748B',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `line-${Date.now()}`,
          type: 'line',
          x: 50,
          y: 110,
          width: 700,
          height: 3,
          color: '#3B82F6',
        },
      ],
    },
    {
      id: 'grade-table',
      name: 'Grade Table',
      description: 'Standard grade table with subjects and marks columns',
      category: 'table',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
      elements: [
        {
          id: `table-${Date.now()}`,
          type: 'table',
          x: 50,
          y: 150,
          width: 700,
          height: 300,
          headerColor: '#3B82F6',
          headerTextColor: '#FFFFFF',
          borderColor: '#E2E8F0',
          fontSize: 12,
          data: [
            [{ content: 'Subject' }, { content: 'Max Marks' }, { content: 'Marks Obtained' }, { content: 'Grade' }],
            [{ content: 'Mathematics' }, { content: '100' }, { content: '' }, { content: '' }],
            [{ content: 'Science' }, { content: '100' }, { content: '' }, { content: '' }],
            [{ content: 'English' }, { content: '100' }, { content: '' }, { content: '' }],
            [{ content: 'Social Studies' }, { content: '100' }, { content: '' }, { content: '' }],
            [{ content: 'Total' }, { content: '400' }, { content: '' }, { content: '' }],
          ],
          colWidths: [250, 150, 150, 150],
          rowHeights: [40, 40, 40, 40, 40, 40],
        },
      ],
    },
    {
      id: 'student-info',
      name: 'Student Info Card',
      description: 'Student information section with photo placeholder',
      category: 'card',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      elements: [
        {
          id: `shape-${Date.now()}-1`,
          type: 'shape',
          x: 50,
          y: 140,
          width: 350,
          height: 150,
          shapeType: 'rectangle',
          backgroundColor: '#F8FAFC',
          borderColor: '#CBD5E1',
          borderWidth: 2,
        },
        {
          id: `text-${Date.now()}-3`,
          type: 'text',
          x: 70,
          y: 160,
          width: 150,
          height: 20,
          content: 'Student Name:',
          fontSize: 12,
          fontWeight: 600,
          color: '#475569',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-4`,
          type: 'text',
          x: 220,
          y: 160,
          width: 160,
          height: 20,
          content: '[Student Name]',
          fontSize: 12,
          fontWeight: 400,
          color: '#1E293B',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-5`,
          type: 'text',
          x: 70,
          y: 190,
          width: 150,
          height: 20,
          content: 'Roll Number:',
          fontSize: 12,
          fontWeight: 600,
          color: '#475569',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-6`,
          type: 'text',
          x: 220,
          y: 190,
          width: 160,
          height: 20,
          content: '[Roll No]',
          fontSize: 12,
          fontWeight: 400,
          color: '#1E293B',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-7`,
          type: 'text',
          x: 70,
          y: 220,
          width: 150,
          height: 20,
          content: 'Class:',
          fontSize: 12,
          fontWeight: 600,
          color: '#475569',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-8`,
          type: 'text',
          x: 220,
          y: 220,
          width: 160,
          height: 20,
          content: '[Class/Section]',
          fontSize: 12,
          fontWeight: 400,
          color: '#1E293B',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-9`,
          type: 'text',
          x: 70,
          y: 250,
          width: 150,
          height: 20,
          content: 'Academic Year:',
          fontSize: 12,
          fontWeight: 600,
          color: '#475569',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-10`,
          type: 'text',
          x: 220,
          y: 250,
          width: 160,
          height: 20,
          content: '2024-2025',
          fontSize: 12,
          fontWeight: 400,
          color: '#1E293B',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
      ],
    },
    {
      id: 'signature-footer',
      name: 'Signature Footer',
      description: 'Footer with signature placeholders for teacher, principal, and parent',
      category: 'footer',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      elements: [
        {
          id: `line-${Date.now()}-1`,
          type: 'line',
          x: 50,
          y: 680,
          width: 200,
          height: 2,
          color: '#94A3B8',
        },
        {
          id: `text-${Date.now()}-11`,
          type: 'text',
          x: 50,
          y: 690,
          width: 200,
          height: 20,
          content: 'Class Teacher',
          fontSize: 11,
          fontWeight: 500,
          color: '#64748B',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `line-${Date.now()}-2`,
          type: 'line',
          x: 300,
          y: 680,
          width: 200,
          height: 2,
          color: '#94A3B8',
        },
        {
          id: `text-${Date.now()}-12`,
          type: 'text',
          x: 300,
          y: 690,
          width: 200,
          height: 20,
          content: 'Principal',
          fontSize: 11,
          fontWeight: 500,
          color: '#64748B',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `line-${Date.now()}-3`,
          type: 'line',
          x: 550,
          y: 680,
          width: 200,
          height: 2,
          color: '#94A3B8',
        },
        {
          id: `text-${Date.now()}-13`,
          type: 'text',
          x: 550,
          y: 690,
          width: 200,
          height: 20,
          content: 'Parent/Guardian',
          fontSize: 11,
          fontWeight: 500,
          color: '#64748B',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
      ],
    },
    {
      id: 'remarks-section',
      name: 'Remarks Section',
      description: 'Text box for teacher remarks and comments',
      category: 'layout',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      ),
      elements: [
        {
          id: `shape-${Date.now()}-2`,
          type: 'shape',
          x: 50,
          y: 480,
          width: 700,
          height: 120,
          shapeType: 'rectangle',
          backgroundColor: '#FFFBEB',
          borderColor: '#FCD34D',
          borderWidth: 2,
        },
        {
          id: `text-${Date.now()}-14`,
          type: 'text',
          x: 70,
          y: 495,
          width: 100,
          height: 20,
          content: 'Remarks:',
          fontSize: 13,
          fontWeight: 600,
          color: '#92400E',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-15`,
          type: 'text',
          x: 70,
          y: 525,
          width: 650,
          height: 60,
          content: '[Teacher remarks and comments]',
          fontSize: 12,
          fontWeight: 400,
          color: '#78350F',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
      ],
    },
    {
      id: 'attendance-box',
      name: 'Attendance Box',
      description: 'Small attendance summary section',
      category: 'card',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
      elements: [
        {
          id: `shape-${Date.now()}-3`,
          type: 'shape',
          x: 450,
          y: 140,
          width: 300,
          height: 120,
          shapeType: 'rectangle',
          backgroundColor: '#F0FDF4',
          borderColor: '#86EFAC',
          borderWidth: 2,
        },
        {
          id: `text-${Date.now()}-16`,
          type: 'text',
          x: 470,
          y: 155,
          width: 260,
          height: 25,
          content: 'Attendance Summary',
          fontSize: 14,
          fontWeight: 700,
          color: '#166534',
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-17`,
          type: 'text',
          x: 470,
          y: 190,
          width: 120,
          height: 20,
          content: 'Total Days:',
          fontSize: 11,
          fontWeight: 600,
          color: '#15803D',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-18`,
          type: 'text',
          x: 620,
          y: 190,
          width: 110,
          height: 20,
          content: '[Total]',
          fontSize: 11,
          fontWeight: 400,
          color: '#166534',
          textAlign: 'right',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-19`,
          type: 'text',
          x: 470,
          y: 215,
          width: 120,
          height: 20,
          content: 'Present:',
          fontSize: 11,
          fontWeight: 600,
          color: '#15803D',
          textAlign: 'left',
          fontFamily: 'Inter, sans-serif',
        },
        {
          id: `text-${Date.now()}-20`,
          type: 'text',
          x: 620,
          y: 215,
          width: 110,
          height: 20,
          content: '[Present]',
          fontSize: 11,
          fontWeight: 400,
          color: '#166534',
          textAlign: 'right',
          fontFamily: 'Inter, sans-serif',
        },
      ],
    },
  ];

  const categories = [
    { id: 'all', name: 'All', icon: '🎨' },
    { id: 'header', name: 'Headers', icon: '📋' },
    { id: 'table', name: 'Tables', icon: '📊' },
    { id: 'card', name: 'Cards', icon: '🎴' },
    { id: 'footer', name: 'Footers', icon: '✍️' },
    { id: 'layout', name: 'Layouts', icon: '📐' },
  ];

  const filteredComponents = componentTemplates.filter(comp => {
    const matchesCategory = selectedCategory === 'all' || comp.category === selectedCategory;
    const matchesSearch = comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         comp.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Component Library</h3>
        
        {/* Search */}
        <div className="relative mb-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search components..."
            className="w-full px-3 py-2 pl-9 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
          <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Components Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredComponents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <svg className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No components found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredComponents.map(component => (
              <button
                key={component.id}
                onClick={() => onAddComponents(component.elements)}
                className="group p-4 bg-gray-50 dark:bg-gray-700/50 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                    {component.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                      {component.name}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                      {component.description}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {component.elements.length} element{component.elements.length !== 1 ? 's' : ''}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {component.category}
                      </span>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer Tip */}
      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border-t border-blue-200 dark:border-blue-800">
        <p className="text-xs text-blue-700 dark:text-blue-300 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Click any component to add it to your canvas
        </p>
      </div>
    </div>
  );
};
