import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import * as electionService from '../../src/services/electionService';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { ArrowLeft, Calendar, Users, TrendingUp, Vote, CheckCircle, Eye } from 'lucide-react';

interface Election {
  id: string;
  title: string;
  description: string;
  positions: string[];
  parties: any[];
  eligibleVoters: any[];
  startDate: string;
  endDate: string;
  status: 'draft' | 'active' | 'completed';
  resultsVisible: boolean;
  totalVotes: number;
  electionType: string;
}

interface StudentElectionsProps {
  currentUser: User;
}

const StudentElections: React.FC<StudentElectionsProps> = ({ currentUser }) => {
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [votingMode, setVotingMode] = useState(false);
  const [selectedParty, setSelectedParty] = useState<any>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.schoolId) {
      loadElections();
    }
  }, [currentUser]);

  const loadElections = async () => {
    try {
      setLoading(true);
      const allElections = await electionService.getElectionsBySchool(currentUser!.schoolId!);
      
      console.log('🔍 [StudentElections] Loading elections...');
      console.log('🔍 [StudentElections] Current user ID:', currentUser!.id);
      
      const eligibleElections = allElections.filter(election => {
        if (election.status !== 'active') return false;
        
        const isEligible = election.eligibleVoters.some((v: any) => {
          if (typeof v === 'string') {
            return v === currentUser!.id;
          } else {
            return v.id === currentUser!.id;
          }
        });
        
        return isEligible;
      });
      
      console.log('✅ [StudentElections] Eligible elections:', eligibleElections.length);
      setElections(eligibleElections);
    } catch (error: any) {
      console.error('❌ [StudentElections] Error loading elections:', error);
      toast.error('Failed to load elections');
    } finally {
      setLoading(false);
    }
  };

  const hasVoted = (election: Election) => {
    const voter = election.eligibleVoters.find((v: any) => 
      typeof v === 'string' ? v === currentUser.id : v.id === currentUser.id
    );
    return typeof voter === 'object' ? voter?.hasVoted : false;
  };

  const handleSelectParty = (party: any) => {
    setSelectedParty(party);
    setShowConfirmation(true);
  };

  const handleConfirmVote = async () => {
    if (!selectedElection || !selectedParty) return;

    try {
      setSubmitting(true);
      
      // Get user name with fallback
      const voterName = currentUser.name || currentUser.email || 'Student';
      const voterStudentId = currentUser.studentId || currentUser.id;
      
      console.log('🗳️ [StudentVote] Submitting vote:', {
        electionId: selectedElection.id,
        voterId: currentUser.id,
        voterName,
        partyId: selectedParty.id,
        partyName: selectedParty.name
      });
      
      await electionService.castVoteLegacy(
        selectedElection.id,
        currentUser.id,
        voterName,
        voterStudentId,
        currentUser.schoolId!,
        undefined,
        selectedParty.id,
        undefined
      );
      
      console.log('✅ [StudentVote] Vote recorded successfully!');
      toast.success('🎉 Your vote has been recorded successfully!');
      setShowConfirmation(false);
      setVotingMode(false);
      setSelectedParty(null);
      await loadElections();
    } catch (error: any) {
      console.error('❌ [StudentVote] Error submitting vote:', error);
      toast.error(error.message || 'Failed to submit vote');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  // Confirmation Modal
  if (showConfirmation && selectedParty) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full shadow-2xl">
          <div className="p-6">
            <div className="text-center mb-6">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                <span className="text-4xl">⚠️</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Confirm Your Vote
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Are you sure you want to vote for this party?
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 rounded-xl p-6 mb-6 border-2" style={{ borderColor: selectedParty.color || '#3B82F6' }}>
              <div className="flex items-center gap-4">
                {selectedParty.logoURL ? (
                  <img
                    src={selectedParty.logoURL}
                    alt={selectedParty.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {selectedParty.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                    {selectedParty.name}
                  </h4>
                  {selectedParty.slogan && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 italic mt-1">
                      "{selectedParty.slogan}"
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 text-center">
                ⚠️ This action cannot be undone. Make sure you've selected the right party.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowConfirmation(false);
                  setSelectedParty(null);
                }}
                disabled={submitting}
                className="flex-1 px-6 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmVote}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-xl hover:from-green-700 hover:to-green-800 transition disabled:opacity-50 shadow-lg"
              >
                {submitting ? 'Submitting...' : '✓ Confirm Vote'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Voting View
  if (votingMode && selectedElection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => {
              setVotingMode(false);
              setSelectedParty(null);
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium mb-6 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Election Details
          </button>

          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              🗳️ Cast Your Vote
            </h1>
            <p className="text-blue-100 text-lg">
              Select the party you want to support
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {selectedElection.parties?.map((party) => (
              <button
                key={party.id}
                onClick={() => handleSelectParty(party)}
                className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all hover:shadow-2xl hover:scale-105 transform"
              >
                <div
                  className="p-6 text-white relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${party.color || '#3B82F6'}, ${party.color || '#3B82F6'}dd)`
                  }}
                >
                  <div className="relative z-10 flex items-center gap-4">
                    {party.logoURL ? (
                      <img
                        src={party.logoURL}
                        alt={party.name}
                        className="w-20 h-20 rounded-full object-cover border-4 border-white/30 shadow-lg"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl font-bold border-4 border-white/30">
                        {party.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 text-left">
                      <h3 className="text-2xl font-bold mb-1">{party.name}</h3>
                      {party.slogan && (
                        <p className="text-sm opacity-90 italic">"{party.slogan}"</p>
                      )}
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                </div>

                <div className="p-6">
                  <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
                    Candidates ({party.candidates?.length || 0})
                  </h4>
                  <div className="space-y-3">
                    {party.candidates?.slice(0, 3).map((candidate: any) => (
                      <div
                        key={candidate.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                      >
                        {candidate.photoURL ? (
                          <img
                            src={candidate.photoURL}
                            alt={candidate.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-gray-600 font-bold">
                            {candidate.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {candidate.name}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {candidate.position}
                          </p>
                        </div>
                      </div>
                    ))}
                    {party.candidates && party.candidates.length > 3 && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                        +{party.candidates.length - 3} more
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <div className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl text-center group-hover:shadow-lg transition">
                    Vote for {party.name}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Election Details View
  if (selectedElection) {
    const hasVotedAlready = hasVoted(selectedElection);
    const totalVoters = selectedElection.eligibleVoters.length;
    const votedVotersCount = selectedElection.eligibleVoters.filter((v: any) => 
      typeof v === 'object' ? v.hasVoted : false
    ).length;
    const turnoutPercentage = totalVoters > 0 ? ((votedVotersCount / totalVoters) * 100).toFixed(1) : '0';

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => setSelectedElection(null)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium mb-6 transition"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Elections
          </button>

          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 text-white shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {selectedElection.title}
              </h1>
              <p className="text-xl text-blue-100 mb-6">{selectedElection.description}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Calendar className="w-4 h-4" />
                  <span>Ends: {format(new Date(selectedElection.endDate), 'PPP')}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Users className="w-4 h-4" />
                  <span>{totalVoters} eligible voters</span>
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <TrendingUp className="w-4 h-4" />
                  <span>{turnoutPercentage}% turnout</span>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          </div>

          {hasVotedAlready ? (
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-2xl p-6 mb-8 text-white shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-1">You've Voted!</h3>
                  <p className="text-green-100">Thank you for participating.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 mb-8 border-2 border-blue-200 dark:border-blue-800 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                    <Vote className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Ready to Vote
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Cast your vote for your preferred party
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setVotingMode(true)}
                  className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg rounded-xl hover:shadow-2xl transform hover:scale-105 transition"
                >
                  🗳️ Cast Your Vote
                </button>
              </div>
            </div>
          )}

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <span className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                {selectedElection.parties?.length || 0}
              </span>
              Participating Parties
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedElection.parties?.map((party) => (
                <div
                  key={party.id}
                  className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border border-gray-200 dark:border-gray-700"
                >
                  <div
                    className="p-6 text-white relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${party.color || '#3B82F6'}, ${party.color || '#3B82F6'}dd)`
                    }}
                  >
                    <div className="relative z-10 flex items-center gap-4">
                      {party.logoURL ? (
                        <img
                          src={party.logoURL}
                          alt={party.name}
                          className="w-16 h-16 rounded-full object-cover border-4 border-white/30 shadow-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-bold border-4 border-white/30">
                          {party.name.charAt(0)}
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-bold">{party.name}</h3>
                        {party.slogan && (
                          <p className="text-sm opacity-90 italic mt-1">"{party.slogan}"</p>
                        )}
                      </div>
                    </div>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                  </div>

                  <div className="p-6">
                    <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
                      Candidates ({party.candidates?.length || 0})
                    </h4>
                    <div className="space-y-3">
                      {party.candidates?.map((candidate: any) => (
                        <div
                          key={candidate.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                        >
                          {candidate.photoURL ? (
                            <img
                              src={candidate.photoURL}
                              alt={candidate.name}
                              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200 dark:border-gray-600"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-gray-600 font-bold">
                              {candidate.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {candidate.name}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {candidate.position}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedElection.resultsVisible && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <Eye className="w-7 h-7 text-blue-600" />
                Live Results
              </h2>
              <div className="space-y-4">
                {selectedElection.parties?.sort((a, b) => (b.voteCount || 0) - (a.voteCount || 0)).map((party, index) => {
                  const percentage = selectedElection.totalVotes > 0 
                    ? ((party.voteCount || 0) / selectedElection.totalVotes * 100).toFixed(1)
                    : '0';
                  
                  return (
                    <div key={party.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className={`text-2xl font-bold ${index === 0 ? 'text-yellow-500' : 'text-gray-400'}`}>
                            #{index + 1}
                          </span>
                          {party.logoURL && (
                            <img src={party.logoURL} alt={party.name} className="w-10 h-10 rounded-full" />
                          )}
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">{party.name}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{party.slogan}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">{party.voteCount || 0}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{percentage}%</p>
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
          )}
        </div>
      </div>
    );
  }

  // Elections List View
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
            🗳️ School Elections
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Your voice matters! Cast your vote and make a difference.
          </p>
        </div>

        {elections.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-16 text-center border border-gray-200 dark:border-gray-700">
            <div className="text-8xl mb-6">📭</div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
              No Active Elections
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              There are no elections running at the moment. Check back later!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {elections.map(election => {
              const hasVotedAlready = hasVoted(election);
              const totalVoters = election.eligibleVoters.length;
              const votedCount = election.eligibleVoters.filter((v: any) => 
                typeof v === 'object' ? v.hasVoted : false
              ).length;
              const turnoutPercentage = totalVoters > 0 
                ? ((votedCount / totalVoters) * 100).toFixed(1) 
                : '0';

              return (
                <div
                  key={election.id}
                  onClick={() => setSelectedElection(election)}
                  className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all cursor-pointer transform hover:scale-105 border border-gray-200 dark:border-gray-700 group"
                >
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white relative overflow-hidden">
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold line-clamp-2 flex-1">
                          {election.title}
                        </h3>
                        {hasVotedAlready ? (
                          <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 ml-2" />
                        ) : (
                          <Vote className="w-6 h-6 flex-shrink-0 ml-2" />
                        )}
                      </div>
                      <p className="text-blue-100 text-sm line-clamp-2">
                        {election.description}
                      </p>
                    </div>
                    <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs">
                        Ends: {format(new Date(election.endDate), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-xs">{turnoutPercentage}% turnout ({votedCount}/{totalVoters})</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4" />
                      <span className="text-xs">{election.parties?.length || 0} parties</span>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    {hasVotedAlready ? (
                      <div className="w-full py-3 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 font-semibold rounded-xl text-center flex items-center justify-center gap-2">
                        <CheckCircle className="w-5 h-5" />
                        You've Voted
                      </div>
                    ) : (
                      <div className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl text-center group-hover:shadow-lg transition">
                        Vote Now
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentElections;
