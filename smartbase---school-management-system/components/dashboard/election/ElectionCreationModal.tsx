import React, { useState, useEffect } from 'react';
import { CreateElectionDTO } from '../../../src/types/election';
import { User } from '../../../types';
import toast from 'react-hot-toast';

interface Candidate {
  name: string;
  position: string;
  photoURL?: string;
  photoFile?: File;
}

interface Party {
  id: string;
  name: string;
  slogan: string;
  logoURL?: string;
  logoFile?: File;
  color: string;
  candidates: Candidate[];
}

interface ElectionCreationModalProps {
  onClose: () => void;
  onCreate: (data: CreateElectionDTO) => void;
  schoolId: string;
}

export const CreateElectionModal: React.FC<ElectionCreationModalProps> = ({
  onClose,
  onCreate,
  schoolId,
}) => {
  const [step, setStep] = useState(1); // 1: Basic, 2: Voters, 3: Parties
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    resultsVisible: false,
  });
  
  const [students, setStudents] = useState<User[]>([]);
  const [selectedVoters, setSelectedVoters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [parties, setParties] = useState<Party[]>([]);
  const [editingPartyId, setEditingPartyId] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, [schoolId]);

  const loadStudents = async () => {
    try {
      const { collection, query, where, getDocs } = await import('firebase/firestore');
      const { db } = await import('../../../src/config/firebase');
      
      const q = query(
        collection(db, 'users'),
        where('schoolId', '==', schoolId),
        where('role', '==', 'student')
      );
      
      const snapshot = await getDocs(q);
      const studentsList: any[] = [];
      
      snapshot.forEach((doc) => {
        studentsList.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      setStudents(studentsList);
      // Auto-select all students by default
      setSelectedVoters(studentsList.map(s => s.id));
    } catch (error) {
      console.error('Error loading students:', error);
      setStudents([]);
    }
  };

  const toggleVoter = (studentId: string) => {
    if (selectedVoters.includes(studentId)) {
      setSelectedVoters(selectedVoters.filter((id) => id !== studentId));
    } else {
      setSelectedVoters([...selectedVoters, studentId]);
    }
  };

  const selectAllVoters = () => {
    setSelectedVoters(students.map((s) => s.id));
  };

  const deselectAllVoters = () => {
    setSelectedVoters([]);
  };

  const addParty = () => {
    const newParty: Party = {
      id: Date.now().toString(),
      name: '',
      slogan: '',
      color: '#3B82F6',
      candidates: [],
    };
    setParties([...parties, newParty]);
    setEditingPartyId(newParty.id);
  };

  const updateParty = (partyId: string, updates: Partial<Party>) => {
    setParties(parties.map(p => p.id === partyId ? { ...p, ...updates } : p));
  };

  const deleteParty = (partyId: string) => {
    setParties(parties.filter(p => p.id !== partyId));
    if (editingPartyId === partyId) setEditingPartyId(null);
  };

  const addCandidateToParty = (partyId: string) => {
    const newCandidate: Candidate = {
      name: '',
      position: '',
    };
    updateParty(partyId, {
      candidates: [...(parties.find(p => p.id === partyId)?.candidates || []), newCandidate],
    });
  };

  const updateCandidate = (partyId: string, candidateIndex: number, updates: Partial<Candidate>) => {
    const party = parties.find(p => p.id === partyId);
    if (!party) return;
    
    const updatedCandidates = [...party.candidates];
    updatedCandidates[candidateIndex] = { ...updatedCandidates[candidateIndex], ...updates };
    updateParty(partyId, { candidates: updatedCandidates });
  };

  const deleteCandidate = (partyId: string, candidateIndex: number) => {
    const party = parties.find(p => p.id === partyId);
    if (!party) return;
    
    const updatedCandidates = party.candidates.filter((_, i) => i !== candidateIndex);
    updateParty(partyId, { candidates: updatedCandidates });
  };

  const handleLogoUpload = (partyId: string, file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateParty(partyId, { logoURL: e.target?.result as string, logoFile: file });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCandidatePhotoUpload = (partyId: string, candidateIndex: number, file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        updateCandidate(partyId, candidateIndex, { 
          photoURL: e.target?.result as string, 
          photoFile: file 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter election title');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      toast.error('Please select start and end dates');
      return;
    }
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast.error('End date must be after start date');
      return;
    }
    if (selectedVoters.length === 0) {
      toast.error('Please select at least one eligible voter');
      return;
    }
    if (parties.length === 0) {
      toast.error('Please add at least one party');
      return;
    }

    // Validate parties
    for (const party of parties) {
      if (!party.name.trim()) {
        toast.error('All parties must have a name');
        return;
      }
      if (party.candidates.length === 0) {
        toast.error(`Party "${party.name}" must have at least one candidate`);
        return;
      }
      for (const candidate of party.candidates) {
        if (!candidate.name.trim() || !candidate.position.trim()) {
          toast.error(`All candidates in "${party.name}" must have name and position`);
          return;
        }
      }
    }

    const electionData: CreateElectionDTO = {
      title: formData.title,
      description: formData.description,
      electionType: 'party-based',
      positions: [],
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      eligibleVoters: selectedVoters,
      allowRevote: false,
      requireVerification: false,
      resultsVisible: formData.resultsVisible,
      parties: parties as any, // Will be properly typed in the DTO
    };

    onCreate(electionData);
  };

  const filteredStudents = students.filter((student) =>
    student.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentParty = parties.find(p => p.id === editingPartyId);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Create Election</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Step {step} of 3: {step === 1 ? 'Basic Info' : step === 2 ? 'Eligible Voters' : 'Parties & Candidates'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Election Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 2024 Student Council Election"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief description of the election..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    End Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.resultsVisible}
                  onChange={(e) => setFormData({ ...formData, resultsVisible: e.target.checked })}
                  className="w-4 h-4 rounded"
                />
                <div>
                  <p className="text-sm text-gray-900 dark:text-white">Show Live Results</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Students can see results while voting</p>
                </div>
              </label>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Next: Select Voters
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Eligible Voters */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Select which students can vote in this election. All students are selected by default.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {selectedVoters.length} of {students.length} students selected
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={selectAllVoters}
                    className="text-xs px-2 py-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={deselectAllVoters}
                    className="text-xs px-2 py-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <div className="border border-gray-300 dark:border-gray-600 rounded-lg max-h-96 overflow-y-auto">
                {students.length === 0 ? (
                  <div className="p-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    <p className="mb-2">No students found in this school</p>
                    <p className="text-xs">Make sure students are registered in the system</p>
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">
                    No students match "{searchQuery}"
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredStudents.map((student) => (
                      <label
                        key={student.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedVoters.includes(student.id)}
                          onChange={() => toggleVoter(student.id)}
                          className="w-4 h-4 rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            {student.email} {student.grade ? `• Grade ${student.grade}` : ''}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={selectedVoters.length === 0}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next: Add Parties
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Parties & Candidates */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Create political parties and add candidates with their positions to each party.
                </p>
              </div>

              {/* Parties List */}
              <div className="space-y-3">
                {parties.map((party) => (
                  <div
                    key={party.id}
                    className={`border-2 rounded-lg p-3 ${
                      editingPartyId === party.id
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Party Logo */}
                      <div className="flex-shrink-0">
                        <label className="block cursor-pointer">
                          <div className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden flex items-center justify-center bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600">
                            {party.logoURL ? (
                              <img src={party.logoURL} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-xs text-gray-500">Logo</span>
                            )}
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleLogoUpload(party.id, file);
                            }}
                          />
                        </label>
                      </div>

                      {/* Party Details */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start gap-2">
                          <input
                            type="text"
                            value={party.name}
                            onChange={(e) => updateParty(party.id, { name: e.target.value })}
                            onFocus={() => setEditingPartyId(party.id)}
                            placeholder="Party Name *"
                            className="flex-1 px-3 py-1.5 text-sm font-medium rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <input
                            type="color"
                            value={party.color}
                            onChange={(e) => updateParty(party.id, { color: e.target.value })}
                            className="w-10 h-8 rounded border border-gray-300 dark:border-gray-600 cursor-pointer"
                            title="Party Color"
                          />
                          <button
                            type="button"
                            onClick={() => deleteParty(party.id)}
                            className="px-2 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                          >
                            Delete
                          </button>
                        </div>

                        <input
                          type="text"
                          value={party.slogan}
                          onChange={(e) => updateParty(party.id, { slogan: e.target.value })}
                          onFocus={() => setEditingPartyId(party.id)}
                          placeholder="Party Slogan"
                          className="w-full px-3 py-1.5 text-sm italic rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        {/* Candidates */}
                        {editingPartyId === party.id && (
                          <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                Candidates ({party.candidates.length})
                              </span>
                              <button
                                type="button"
                                onClick={() => addCandidateToParty(party.id)}
                                className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                              >
                                + Add Candidate
                              </button>
                            </div>

                            {party.candidates.map((candidate, idx) => (
                              <div key={idx} className="flex items-start gap-2 p-2 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
                                {/* Candidate Photo */}
                                <label className="flex-shrink-0 cursor-pointer">
                                  <div className="w-12 h-12 rounded border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden flex items-center justify-center bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600">
                                    {candidate.photoURL ? (
                                      <img src={candidate.photoURL} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                      <span className="text-xs text-gray-500">📷</span>
                                    )}
                                  </div>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) handleCandidatePhotoUpload(party.id, idx, file);
                                    }}
                                  />
                                </label>

                                <div className="flex-1 space-y-1">
                                  <input
                                    type="text"
                                    value={candidate.name}
                                    onChange={(e) => updateCandidate(party.id, idx, { name: e.target.value })}
                                    placeholder="Candidate Name *"
                                    className="w-full px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  />
                                  <input
                                    type="text"
                                    value={candidate.position}
                                    onChange={(e) => updateCandidate(party.id, idx, { position: e.target.value })}
                                    placeholder="Position (e.g., President) *"
                                    className="w-full px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  />
                                </div>

                                <button
                                  type="button"
                                  onClick={() => deleteCandidate(party.id, idx)}
                                  className="px-1.5 py-1 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addParty}
                  className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition"
                >
                  + Add New Party
                </button>
              </div>

              <div className="flex justify-between gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={parties.length === 0}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Election
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
