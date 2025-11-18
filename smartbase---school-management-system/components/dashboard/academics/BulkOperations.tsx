import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

interface BulkOperationsProps {
    onUpload: (data: any[]) => void;
    onClose: () => void;
}

export const BulkOperations: React.FC<BulkOperationsProps> = ({ onUpload, onClose }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploadedData, setUploadedData] = useState<any[]>([]);
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = (file: File) => {
        const reader = new FileReader();
        setFileName(file.name);
        
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet);
                
                setUploadedData(jsonData);
                toast.success(`Successfully loaded ${jsonData.length} records from ${file.name}`);
            } catch (error) {
                toast.error('Failed to parse file. Please ensure it is a valid Excel or CSV file.');
            }
        };
        
        reader.readAsArrayBuffer(file);
    };

    const handleUpload = () => {
        if (uploadedData.length > 0) {
            onUpload(uploadedData);
            toast.success('Data uploaded successfully!');
            onClose();
        } else {
            toast.error('Please upload a file first');
        }
    };

    const downloadTemplate = () => {
        const template = [
            { StudentID: 'STU001', StudentName: 'John Doe', Math: 85, Science: 90, English: 88 },
            { StudentID: 'STU002', StudentName: 'Jane Smith', Math: 92, Science: 87, English: 95 },
        ];
        
        const worksheet = XLSX.utils.json_to_sheet(template);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
        XLSX.writeFile(workbook, 'grade-upload-template.xlsx');
        toast.success('Template downloaded!');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl animate-scaleIn">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-xl">
                            <i data-feather="upload-cloud" className="w-6 h-6 text-white"></i>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 ml-3">Bulk Upload Grades</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <i data-feather="x" className="w-6 h-6"></i>
                    </button>
                </div>

                <div className="mb-6">
                    <button 
                        onClick={downloadTemplate}
                        className="flex items-center px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all font-semibold">
                        <i data-feather="download" className="w-4 h-4 mr-2"></i>
                        Download Excel Template
                    </button>
                </div>

                <div
                    className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                        dragActive 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleChange}
                        className="hidden"
                    />
                    
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full mb-4">
                        <i data-feather="file-plus" className="w-10 h-10 text-blue-600"></i>
                    </div>
                    
                    <h3 className="text-xl font-bold text-slate-800 mb-2">
                        {fileName || 'Drop your file here'}
                    </h3>
                    <p className="text-slate-600 mb-4">
                        or <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="text-blue-600 font-semibold hover:text-blue-700 underline">
                            browse files
                        </button>
                    </p>
                    <p className="text-sm text-slate-500">Supports Excel (.xlsx, .xls) and CSV files</p>
                </div>

                {uploadedData.length > 0 && (
                    <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4">
                        <div className="flex items-center">
                            <i data-feather="check-circle" className="w-5 h-5 text-green-600 mr-2"></i>
                            <p className="text-green-800 font-semibold">
                                {uploadedData.length} records ready to upload
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-8 flex justify-end space-x-3">
                    <button 
                        onClick={onClose}
                        className="px-6 py-3 bg-slate-200 text-slate-800 rounded-xl hover:bg-slate-300 font-semibold transition-all transform hover:scale-105">
                        Cancel
                    </button>
                    <button 
                        onClick={handleUpload}
                        disabled={uploadedData.length === 0}
                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 font-semibold transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
                        <i data-feather="upload" className="w-5 h-5 inline mr-2"></i>
                        Upload Data
                    </button>
                </div>
            </div>
        </div>
    );
};

interface FilterChip {
    id: string;
    label: string;
    value: string;
    color: string;
}

interface AdvancedFiltersProps {
    onFilterChange: (filters: FilterChip[]) => void;
}

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ onFilterChange }) => {
    const [activeFilters, setActiveFilters] = useState<FilterChip[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);

    const availableFilters = [
        { id: 'year-2024', label: 'Year', value: '2024-2025', color: 'bg-blue-100 text-blue-700' },
        { id: 'class-7a', label: 'Class', value: 'Grade 7A', color: 'bg-green-100 text-green-700' },
        { id: 'subject-math', label: 'Subject', value: 'Mathematics', color: 'bg-purple-100 text-purple-700' },
        { id: 'status-pending', label: 'Status', value: 'Pending', color: 'bg-orange-100 text-orange-700' },
    ];

    const addFilter = (filter: FilterChip) => {
        if (!activeFilters.find(f => f.id === filter.id)) {
            const newFilters = [...activeFilters, filter];
            setActiveFilters(newFilters);
            onFilterChange(newFilters);
        }
        setShowDropdown(false);
    };

    const removeFilter = (filterId: string) => {
        const newFilters = activeFilters.filter(f => f.id !== filterId);
        setActiveFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <i data-feather="sliders" className="w-5 h-5 mr-2 text-blue-600"></i>
                Advanced Filters
            </h3>
            
            <div className="flex flex-wrap gap-2 mb-4">
                {activeFilters.map(filter => (
                    <div key={filter.id} className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold ${filter.color} animate-scaleIn`}>
                        <span className="mr-2">{filter.label}: {filter.value}</span>
                        <button 
                            onClick={() => removeFilter(filter.id)}
                            className="hover:opacity-70 transition-opacity">
                            <i data-feather="x" className="w-4 h-4"></i>
                        </button>
                    </div>
                ))}
                
                <div className="relative">
                    <button 
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="inline-flex items-center px-4 py-1.5 border-2 border-dashed border-slate-300 rounded-full text-sm font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all">
                        <i data-feather="plus" className="w-4 h-4 mr-1"></i>
                        Add Filter
                    </button>
                    
                    {showDropdown && (
                        <div className="absolute top-full mt-2 left-0 bg-white border border-slate-200 rounded-xl shadow-xl z-10 min-w-[200px] animate-slideDown">
                            {availableFilters.map(filter => (
                                <button
                                    key={filter.id}
                                    onClick={() => addFilter(filter)}
                                    className="w-full text-left px-4 py-2 hover:bg-slate-50 transition-colors first:rounded-t-xl last:rounded-b-xl">
                                    <span className="font-semibold text-slate-700">{filter.label}:</span>
                                    <span className="text-slate-600 ml-2">{filter.value}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
