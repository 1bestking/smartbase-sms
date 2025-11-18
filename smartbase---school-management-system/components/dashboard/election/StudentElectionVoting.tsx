import React, { useState, useEffect } from 'react';
import * as electionService from '../../../src/services/electionService';
import { Election, Party, PartyMember } from '../../../src/types/election';
import { User } from '../../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

interface StudentElectionVotingProps {
  currentUser: User;
}

const StudentElectionVoting: React.FC<StudentElectionVotingProps> = ({ currentUser }) => {
  const user = currentUser;
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [loading, setLoading] = useState(true);
  const [showVotingModal, setShowVotingModal] = useState(false);
  const [showResultsModal, setShowResultsModal] = useState(false);

  useEffect(() => {
    if (user?.schoolId) {
      loadActiveElections();
    }
  }, [user]);

  const loadActiveElections = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading active elections for school:', user!.schoolId);
      const data = await electionService.getActiveElections(user!.schoolId!);
      console.log('✅ Loaded elections:', data);
      console.log('📊 Number of elections:', data.length);
      setElections(data);
    } catch (error: any) {
      console.error('❌ Error loading elections:', error);
      toast.error(error.message || 'Failed to load elections');
    } finally {
      setLoading(false);
    }
  };

  const hasVotedInElection = (election: Election): boolean => {
    return election.votedVoters?.includes(user!.id) || false;
  };

  const isEligibleToVote = (election: Election): boolean => {
    // Debug logging
    console.log('Checking eligibility:', {
      userId: user!.id,
      eligibleVoters: election.eligibleVoters,
      isEligible: election.eligibleVoters?.includes(user!.id)
    });
    return election.eligibleVoters?.includes(user!.id) || false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-3">
            🗳️ School Elections
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Your voice matters! Cast your vote and make a difference.
          </p>
        </div>

        {/* Elections List */}
        {elections.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              No Active Elections
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              There are no elections running at the moment. Check back later!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {elections.map((election) => {
              const hasVoted = hasVotedInElection(election);
              const isEligible = isEligibleToVote(election);
              const canVote = isEligible && !hasVoted;

              return (
                <div
                  key={election.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
                >
                  {/* Election Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex-1">
                        <h2 className="text-2xl md:text-3xl font-bold mb-2">
                          {election.title}
                        </h2>
                        <p className="text-blue-100 mb-3">{election.description}</p>
                        <div className="flex flex-wrap gap-3 text-sm">
                          <span className="bg-white/20 px-3 py-1 rounded-full">
                            📅 Ends: {format(new Date(election.endDate), 'PPP')}
                          </span>
                          <span className="bg-white/20 px-3 py-1 rounded-full">
                            👥 {election.totalVotes} votes cast
                          </span>
                          <span className="bg-white/20 px-3 py-1 rounded-full capitalize">
                            🎯 {election.electionType}
                          </span>
                        </div>
                      </div>

                      {/* Vote Status Badge */}
                      {hasVoted && (
                        <div className="bg-green-500 text-white px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2">
                          ✓ You've Voted
                        </div>
                      )}
                      {!isEligible && (
                        <div className="bg-gray-500 text-white px-4 py-2 rounded-full font-semibold text-sm">
                          Not Eligible
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Election Body */}
                  <div className="p-6">
                    {!isEligible ? (
                      <div className="text-center py-8">
                        <p className="text-gray-600 dark:text-gray-400">
                          You are not eligible to vote in this election.
                        </p>
                      </div>
                    ) : hasVoted ? (
                      <div className="space-y-4">
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
                          <p className="text-green-800 dark:text-green-200 font-medium">
                            ✅ Thank you for voting! Your voice has been recorded.
                          </p>
                        </div>
                        {election.resultsVisible && (
                          <button
                            onClick={() => {
                              setSelectedElection(election);
                              setShowResultsModal(true);
                            }}
                            className="w-full px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
                          >
                            📊 View Results
                          </button>
                        )}
                      </div>
                    ) : (
                      <div>
                        {/* Show Preview of Parties/Candidates */}
                        {election.electionType === 'party-based' ? (
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Participating Parties ({election.parties?.length || 0})
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                              {election.parties?.slice(0, 4).map((party) => (
                                <div
                                  key={party.id}
                                  className="text-center p-3 rounded-lg border-2"
                                  style={{ borderColor: party.color || '#3B82F6' }}
                                >
                                  {party.logoURL && (
                                    <img
                                      src={party.logoURL}
                                      alt={party.name}
                                      className="w-16 h-16 mx-auto rounded-full mb-2 object-cover"
                                    />
                                  )}
                                  <p className="font-semibold text-sm text-gray-900 dark:text-white">
                                    {party.name}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Positions: {election.positions?.join(', ')}
                            </h3>
                          </div>
                        )}

                        <button
                          onClick={() => {
                            setSelectedElection(election);
                            setShowVotingModal(true);
                          }}
                          className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-xl hover:shadow-lg transform hover:scale-105 transition"
                        >
                          🗳️ Cast Your Vote
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Voting Modal */}
        {showVotingModal && selectedElection && (
          <VotingModal
            election={selectedElection}
            studentId={user!.id}
            studentName={user!.name}
            onClose={() => {
              setShowVotingModal(false);
              setSelectedElection(null);
            }}
            onSuccess={() => {
              setShowVotingModal(false);
              setSelectedElection(null);
              loadActiveElections();
              toast.success('🎉 Your vote has been recorded!');
            }}
          />
        )}

        {/* Results Modal */}
        {showResultsModal && selectedElection && (
          <ResultsModal
            election={selectedElection}
            onClose={() => {
              setShowResultsModal(false);
              setSelectedElection(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

// Voting Modal Component
const VotingModal: React.FC<{
  election: Election;
  studentId: string;
  studentName: string;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ election, studentId, studentName, onClose, onSuccess }) => {
  const [step, setStep] = useState<'verify' | 'vote' | 'confirm'>('verify');
  const [studentIdInput, setStudentIdInput] = useState('');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerifyId = () => {
    if (!studentIdInput.trim()) {
      toast.error('Please enter your Student ID');
      return;
    }
    // In production, you'd verify this against the database
    setStep('vote');
  };

  const handleVote = () => {
    if (!selectedParty) {
      toast.error('Please select a party');
      return;
    }
    setStep('confirm');
  };

  const handleConfirmVote = async () => {
    if (!selectedParty) return;

    setLoading(true);
    try {
      await electionService.castVote(
        election.id,
        studentId,
        studentName,
        studentIdInput,
        election.schoolId,
        undefined, // candidateId
        selectedParty.id, // partyId
        undefined // position
      );
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to cast vote');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{election.title}</h2>
              <p className="text-blue-100 text-sm mt-1">
                Step {step === 'verify' ? '1' : step === 'vote' ? '2' : '3'} of 3
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Step 1: Verify Student ID */}
          {step === 'verify' && (
            <div className="max-w-md mx-auto text-center py-8">
              <div className="text-6xl mb-6">🔐</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Verify Your Identity
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Enter your Student ID to prevent fraud and ensure voting integrity.
              </p>
              <input
                type="text"
                value={studentIdInput}
                onChange={(e) => setStudentIdInput(e.target.value)}
                placeholder="Enter Student ID"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-lg font-mono focus:ring-2 focus:ring-blue-500 mb-6"
              />
              <button
                onClick={handleVerifyId}
                className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
              >
                Verify & Continue
              </button>
            </div>
          )}

          {/* Step 2: Cast Vote */}
          {step === 'vote' && election.electionType === 'party-based' && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center">
                Select Your Party
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {election.parties?.map((party) => (
                  <button
                    key={party.id}
                    onClick={() => setSelectedParty(party)}
                    className={`text-left p-6 rounded-xl border-2 transition transform hover:scale-105 ${
                      selectedParty?.id === party.id
                        ? 'ring-4 ring-blue-500 shadow-xl'
                        : 'hover:border-blue-300'
                    }`}
                    style={{
                      borderColor: selectedParty?.id === party.id ? party.color : '#e5e7eb',
                      background: selectedParty?.id === party.id 
                        ? `linear-gradient(135deg, ${party.color}10, ${party.color}05)` 
                        : undefined
                    }}
                  >
                    {/* Party Header */}
                    <div className="flex items-center gap-4 mb-4">
                      {party.logoURL && (
                        <img
                          src={party.logoURL}
                          alt={party.name}
                          className="w-16 h-16 rounded-full object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                          {party.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                          "{party.slogan}"
                        </p>
                      </div>
                      {selectedParty?.id === party.id && (
                        <div className="text-2xl">✓</div>
                      )}
                    </div>

                    {/* Party Members */}
                    {party.members && party.members.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                          Key Members
                        </p>
                        {party.members.slice(0, 3).map((member) => (
                          <div key={member.id} className="flex items-center gap-2">
                            <img
                              src={member.photoURL}
                              alt={member.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {member.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {member.role}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setStep('verify')}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  ← Back
                </button>
                <button
                  onClick={handleVote}
                  disabled={!selectedParty}
                  className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirm Vote */}
          {step === 'confirm' && selectedParty && (
            <div className="max-w-md mx-auto text-center py-8">
              <div className="text-6xl mb-6">⚠️</div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Confirm Your Vote
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You are about to vote for:
              </p>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-6 mb-6">
                <div className="flex items-center gap-4 justify-center mb-4">
                  {selectedParty.logoURL && (
                    <img
                      src={selectedParty.logoURL}
                      alt={selectedParty.name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  )}
                  <div className="text-left">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                      {selectedParty.name}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                      "{selectedParty.slogan}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
                <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                  ⚠️ This action cannot be undone. Make sure you've selected the right party.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('vote')}
                  className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  ← Back
                </button>
                <button
                  onClick={handleConfirmVote}
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
                >
                  {loading ? 'Submitting...' : '✓ Confirm Vote'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Results Modal Component (Simple version)
const ResultsModal: React.FC<{
  election: Election;
  onClose: () => void;
}> = ({ election, onClose }) => {
  const sortedParties = [...(election.parties || [])].sort((a, b) => b.voteCount - a.voteCount);
  const totalVotes = election.totalVotes || 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Live Results</h2>
              <p className="text-blue-100 text-sm">{election.title}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white/20 rounded-lg p-2 transition"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {sortedParties.map((party, index) => {
            const percentage = totalVotes > 0 ? (party.voteCount / totalVotes * 100) : 0;
            return (
              <div key={party.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                    {party.logoURL && (
                      <img src={party.logoURL} alt={party.name} className="w-10 h-10 rounded-full" />
                    )}
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{party.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{party.slogan}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {party.voteCount}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      background: party.color || '#3B82F6'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudentElectionVoting;
