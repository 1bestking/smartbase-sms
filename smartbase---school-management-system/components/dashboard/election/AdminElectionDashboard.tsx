import React, { useState, useEffect } from 'react';
import * as electionService from '../../../src/services/electionService';
import { Election, Party, Candidate, ElectionResults } from '../../../src/types/election';
import { User } from '../../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { CreateElectionModal } from './ElectionCreationModal';

type Tab = 'overview' | 'parties' | 'results' | 'voters' | 'settings';

interface AdminElectionDashboardProps {
  currentUser: User;
}

const AdminElectionDashboard: React.FC<AdminElectionDashboardProps> = ({ currentUser }) => {
  const user = currentUser;
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateElection, setShowCreateElection] = useState(false);

  useEffect(() => {
    if (user?.schoolId) {
      // Set up real-time listener for elections
      console.log('🔥 [AdminElections] Setting up real-time listener');
      const unsubscribe = electionService.subscribeToElections(
        user.schoolId,
        (updatedElections) => {
          console.log('✅ [AdminElections] Real-time update received:', updatedElections.length);
          
          // Log vote counts for debugging
          updatedElections.forEach(e => {
            console.log(`🔍 Election "${e.title}": ${e.votedVoters?.length || 0} voted, ${e.totalVotes || 0} total votes`);
          });
          
          setElections(updatedElections);
          
          // Update selected election using callback to avoid stale closure
          setSelectedElection(prevSelected => {
            if (prevSelected) {
              const updated = updatedElections.find(e => e.id === prevSelected.id);
              if (updated) {
                console.log('✅ [AdminElections] Updated selected election:', updated.title);
                return updated;
              }
              return prevSelected;
            } else if (updatedElections.length > 0) {
              return updatedElections[0];
            }
            return null;
          });
          
          setLoading(false);
        }
      );

      // Cleanup listener on unmount
      return () => {
        console.log('🧹 [AdminElections] Cleaning up real-time listener');
        unsubscribe();
      };
    }
  }, [user?.schoolId]);

  const loadElections = async () => {
    try {
      setLoading(true);
      const data = await electionService.getElectionsBySchool(user!.schoolId!);
      setElections(data);
      if (data.length > 0 && !selectedElection) {
        setSelectedElection(data[0]);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load elections');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateElection = async (data: any) => {
    try {
      const electionId = await electionService.createElection(
        data,
        user!.schoolId!,
        user!.id
      );
      toast.success('Election created successfully!');
      setShowCreateElection(false);
      await loadElections();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create election');
    }
  };

  const handleActivateElection = async (electionId: string) => {
    try {
      await electionService.activateElection(electionId);
      toast.success('Election activated!');
      await loadElections();
    } catch (error: any) {
      toast.error(error.message || 'Failed to activate election');
    }
  };

  const handleCompleteElection = async (electionId: string) => {
    try {
      await electionService.completeElection(electionId);
      toast.success('Election completed!');
      await loadElections();
    } catch (error: any) {
      toast.error(error.message || 'Failed to complete election');
    }
  };

  const toggleResultsVisibility = async () => {
    if (!selectedElection) return;
    
    try {
      await electionService.updateElection(selectedElection.id, {
        resultsVisible: !selectedElection.resultsVisible,
      });
      toast.success(
        selectedElection.resultsVisible 
          ? 'Results hidden from students' 
          : 'Results now visible to students'
      );
      await loadElections();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update visibility');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Elections</h1>
              <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium text-green-700 dark:text-green-400">Live</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Manage school elections • Real-time updates
            </p>
          </div>
          <button
            onClick={() => setShowCreateElection(true)}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
          >
            + New Election
          </button>
        </div>

        {elections.length === 0 && !loading ? (
          /* Empty State */
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="text-5xl mb-3">🗳️</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              No Elections
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Create your first election
            </p>
            <button
              onClick={() => setShowCreateElection(true)}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Create Election
            </button>
          </div>
        ) : selectedElection ? (
          <>
            {/* Election Selector */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 mb-4">
              <select
                value={selectedElection.id}
                onChange={(e) => {
                  const election = elections.find(el => el.id === e.target.value);
                  setSelectedElection(election || null);
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {elections.map((election) => (
                  <option key={election.id} value={election.id}>
                    {election.title} • {election.status}
                  </option>
                ))}
              </select>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'parties', label: 'Parties & Candidates' },
                  { id: 'results', label: 'Results' },
                  { id: 'voters', label: 'Voters' },
                  { id: 'settings', label: 'Settings' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`px-6 py-3 text-sm font-medium whitespace-nowrap transition ${
                      activeTab === tab.id
                        ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === 'overview' && (
                  <OverviewTab election={selectedElection} />
                )}
                {activeTab === 'parties' && (
                  <PartiesTab election={selectedElection} onUpdate={loadElections} />
                )}
                {activeTab === 'results' && (
                  <ResultsTab 
                    election={selectedElection} 
                    onToggleVisibility={toggleResultsVisibility}
                  />
                )}
                {activeTab === 'voters' && (
                  <VotersTab election={selectedElection} />
                )}
                {activeTab === 'settings' && (
                  <SettingsTab 
                    election={selectedElection} 
                    onUpdate={loadElections}
                    onActivate={handleActivateElection}
                    onComplete={handleCompleteElection}
                  />
                )}
              </div>
            </div>
          </>
        ) : null}

        {/* Create Election Modal */}
        {showCreateElection && (
          <CreateElectionModal
            onClose={() => setShowCreateElection(false)}
            onCreate={handleCreateElection}
            schoolId={user!.schoolId!}
          />
        )}
      </div>
    </div>
  );
};

// Overview Tab
const OverviewTab: React.FC<{ election: Election }> = ({ election }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'completed': return 'bg-gray-100 text-gray-700 dark:bg-gray-700/30 dark:text-gray-400';
      case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  const turnoutPercentage = election.totalEligibleVoters > 0
    ? ((election.votedVoters?.length || 0) / election.totalEligibleVoters * 100).toFixed(1)
    : 0;

  const totalCandidates = election.parties?.reduce((sum, party) => sum + (party.candidates?.length || 0), 0) || 0;

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-900/30 rounded-lg p-4 border-2 border-blue-200 dark:border-blue-800 shadow-sm">
          <div className="text-2xl font-bold text-blue-900 dark:text-blue-100 transition-all duration-300">{election.totalVotes || 0}</div>
          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-medium">Total Votes</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-900/30 rounded-lg p-4 border-2 border-green-200 dark:border-green-800 shadow-sm">
          <div className="text-2xl font-bold text-green-900 dark:text-green-100 transition-all duration-300">{election.votedVoters?.length || 0}</div>
          <div className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">Students Voted</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{election.totalEligibleVoters || 0}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Eligible Voters</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{turnoutPercentage}%</div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Turnout</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{election.parties?.length || 0}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Parties</div>
        </div>
      </div>

      {/* Details */}
      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Status</span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(election.status)}`}>
              {election.status}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Start</span>
            <span className="text-gray-900 dark:text-white">{format(new Date(election.startDate), 'MMM d, yyyy h:mm a')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">End</span>
            <span className="text-gray-900 dark:text-white">{format(new Date(election.endDate), 'MMM d, yyyy h:mm a')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Total Candidates</span>
            <span className="text-gray-900 dark:text-white">{totalCandidates}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600 dark:text-gray-400">Results Visible</span>
            <span className="text-gray-900 dark:text-white">{election.resultsVisible ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      {election.description && (
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
          <p className="text-sm text-gray-700 dark:text-gray-300">{election.description}</p>
        </div>
      )}
    </div>
  );
};

// Parties Tab - View all parties and their candidates
const PartiesTab: React.FC<{ election: Election; onUpdate: () => void }> = ({ election, onUpdate }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          Parties & Candidates ({election.parties?.length || 0} parties)
        </h3>
      </div>

      {!election.parties || election.parties.length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-sm">No parties added yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {election.parties.map((party: any) => (
            <div
              key={party.id}
              className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-600"
              style={{ borderColor: party.color || '#3B82F6' }}
            >
              <div className="flex items-start gap-4">
                {/* Party Logo */}
                {party.logoURL && (
                  <img
                    src={party.logoURL}
                    alt={party.name}
                    className="w-20 h-20 rounded-lg object-cover border-2 border-white dark:border-gray-700 shadow-sm"
                  />
                )}

                {/* Party Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                      {party.name}
                    </h4>
                    <span
                      className="w-4 h-4 rounded-full border-2 border-white dark:border-gray-700"
                      style={{ backgroundColor: party.color || '#3B82F6' }}
                    ></span>
                  </div>
                  {party.slogan && (
                    <p className="text-sm italic text-gray-600 dark:text-gray-400 mb-3">
                      "{party.slogan}"
                    </p>
                  )}

                  {/* Candidates */}
                  {party.candidates && party.candidates.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                        Candidates ({party.candidates.length})
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {party.candidates.map((candidate: any, idx: number) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700"
                          >
                            {candidate.photoURL ? (
                              <img
                                src={candidate.photoURL}
                                alt={candidate.name}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500">
                                👤
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {candidate.name}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                {candidate.position}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500 dark:text-gray-400">No candidates</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Results Tab - Show voting results by position
const ResultsTab: React.FC<{ 
  election: Election; 
  onToggleVisibility: () => void;
}> = ({ election, onToggleVisibility }) => {
  // Group candidates by position
  const candidatesByPosition: { [position: string]: any[] } = {};
  
  election.parties?.forEach((party: any) => {
    party.candidates?.forEach((candidate: any) => {
      if (!candidatesByPosition[candidate.position]) {
        candidatesByPosition[candidate.position] = [];
      }
      candidatesByPosition[candidate.position].push({
        ...candidate,
        partyName: party.name,
        partyColor: party.color,
        partyLogo: party.logoURL,
      });
    });
  });

  return (
    <div className="space-y-4">
      {/* Visibility Toggle */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Live Results</h3>
          <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-blue-700 dark:text-blue-400">Updating</span>
          </div>
        </div>
        <button
          onClick={onToggleVisibility}
          className={`px-3 py-1.5 text-xs rounded-lg font-medium transition ${
            election.resultsVisible
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-gray-100 text-gray-700 dark:bg-gray-700/30 dark:text-gray-400'
          }`}
        >
          {election.resultsVisible ? 'Visible to Students' : 'Hidden from Students'}
        </button>
      </div>

      {Object.keys(candidatesByPosition).length === 0 ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <p className="text-sm">No candidates to display</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(candidatesByPosition).map(([position, candidates]) => {
            // Sort candidates by vote count
            const sortedCandidates = [...candidates].sort((a, b) => (b.voteCount || 0) - (a.voteCount || 0));
            const totalVotesForPosition = sortedCandidates.reduce((sum, c) => sum + (c.voteCount || 0), 0);
            const leadingCandidate = sortedCandidates[0];

            return (
              <div key={position} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                <h4 className="text-md font-bold text-gray-900 dark:text-white mb-4">
                  {position}
                </h4>
                <div className="space-y-3">
                  {sortedCandidates.map((candidate, idx) => {
                    const percentage = totalVotesForPosition > 0 ? ((candidate.voteCount || 0) / totalVotesForPosition * 100) : 0;
                    const isLeading = candidate === leadingCandidate && totalVotesForPosition > 0;

                    return (
                      <div
                        key={idx}
                        className={`bg-white dark:bg-gray-800 rounded-lg p-3 border-2 ${
                          isLeading 
                            ? 'border-yellow-400 dark:border-yellow-600' 
                            : 'border-gray-200 dark:border-gray-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            {candidate.photoURL ? (
                              <img
                                src={candidate.photoURL}
                                alt={candidate.name}
                                className="w-10 h-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500">
                                👤
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                  {candidate.name}
                                </span>
                                {isLeading && (
                                  <span className="text-xs px-1.5 py-0.5 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 rounded">
                                    Leading
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                {candidate.partyName}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold text-gray-900 dark:text-white">
                              {candidate.voteCount || 0}
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              {percentage.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: candidate.partyColor || '#3B82F6'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Voters Tab - Show eligible voters and who has voted
const VotersTab: React.FC<{ election: Election }> = ({ election }) => {
  const votedCount = election.votedVoters?.length || 0;
  const totalVoters = election.totalEligibleVoters || 0;
  const pendingCount = totalVoters - votedCount;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{totalVoters}</div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Eligible</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
          <div className="text-2xl font-bold text-green-700 dark:text-green-400">{votedCount}</div>
          <div className="text-xs text-green-600 dark:text-green-400 mt-1">Voted</div>
        </div>
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
          <div className="text-2xl font-bold text-orange-700 dark:text-orange-400">{pendingCount}</div>
          <div className="text-xs text-orange-600 dark:text-orange-400 mt-1">Pending</div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Voting Status</h3>
        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-4">
          <div
            className="h-full rounded-full bg-green-600 transition-all duration-500"
            style={{ width: `${totalVoters > 0 ? (votedCount / totalVoters * 100) : 0}%` }}
          />
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
          {totalVoters > 0 ? ((votedCount / totalVoters * 100).toFixed(1)) : 0}% turnout
        </p>
      </div>
    </div>
  );
};

// Settings Tab
const SettingsTab: React.FC<{ 
  election: Election; 
  onUpdate: () => void;
  onActivate: (id: string) => void;
  onComplete: (id: string) => void;
}> = ({ election, onUpdate, onActivate, onComplete }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'completed': return 'bg-gray-100 text-gray-700 dark:bg-gray-700/30 dark:text-gray-400';
      case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* Current Status */}
      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Current Status</h3>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded text-sm font-medium ${getStatusColor(election.status)}`}>
            {election.status.toUpperCase()}
          </span>
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {election.status === 'draft' && '• Ready to activate'}
            {election.status === 'active' && '• Students can vote now'}
            {election.status === 'completed' && '• Voting has ended'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Actions</h3>
        <div className="flex gap-3 flex-wrap">
          {election.status === 'draft' && (
            <button
              onClick={() => onActivate(election.id)}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700"
            >
              Activate Election
            </button>
          )}
          {election.status === 'active' && (
            <button
              onClick={() => onComplete(election.id)}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
              Complete Election
            </button>
          )}
          {election.status === 'completed' && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              This election has been completed. No further actions available.
            </div>
          )}
          {election.status === 'draft' && (
            <div className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              💡 Tip: Activate the election to allow students to start voting
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminElectionDashboard;
