import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import * as electionService from '../../src/services/electionService';
import toast from 'react-hot-toast';
import { Plus, Calendar, Users, TrendingUp, Eye, EyeOff, CheckCircle, Clock } from 'lucide-react';
import { CreateElectionModal } from './election/ElectionCreationModal';
import AdminElectionDashboard from '../../src/components/Elections/AdminElectionDashboard';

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
  createdAt: string;
}

interface AdminElectionsProps {
  currentUser: User;
}

const AdminElections: React.FC<AdminElectionsProps> = ({ currentUser }) => {
  const [elections, setElections] = useState<Election[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);

  useEffect(() => {
    if (currentUser?.schoolId) {
      loadElections();
    }
  }, [currentUser]);

  const loadElections = async () => {
    try {
      setLoading(true);
      const data = await electionService.getElectionsBySchool(currentUser!.schoolId!);
      setElections(data);
    } catch (error: any) {
      console.error('Error loading elections:', error);
      toast.error('Failed to load elections');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateElection = async (electionData: any) => {
    try {
      await electionService.createElection(electionData, currentUser!.schoolId!, currentUser!.id);
      toast.success('Election created successfully!');
      setShowCreateModal(false);
      await loadElections();
    } catch (error: any) {
      console.error('Error creating election:', error);
      toast.error('Failed to create election');
    }
  };

  const handleUpdateElection = async (updatedElection: Election) => {
    try {
      await electionService.updateElection(updatedElection.id, updatedElection);
      toast.success('Election updated successfully!');
      await loadElections();
    } catch (error: any) {
      console.error('Error updating election:', error);
      toast.error('Failed to update election');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'draft':
        return <Clock className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (selectedElection) {
    return (
      <AdminElectionDashboard
        election={selectedElection}
        onUpdate={handleUpdateElection}
        onClose={() => {
          setSelectedElection(null);
          loadElections();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Elections</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Create and manage school elections
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Election
          </button>
        </div>

        {/* Elections Grid */}
        {elections.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
            <div className="text-6xl mb-4">🗳️</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No Elections Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first election to get started with democratic student leadership selection
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Your First Election
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {elections.map((election) => {
              const totalVoters = election.eligibleVoters.length;
              const votedCount = election.eligibleVoters.filter((v: any) => v.hasVoted).length;
              const turnoutPercentage = totalVoters > 0 
                ? ((votedCount / totalVoters) * 100).toFixed(1) 
                : '0';

              return (
                <div
                  key={election.id}
                  onClick={() => setSelectedElection(election)}
                  className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                >
                  {/* Header */}
                  <div className="mb-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">
                        {election.title}
                      </h3>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(election.status)}`}>
                        {getStatusIcon(election.status)}
                        {election.status.charAt(0).toUpperCase() + election.status.slice(1)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {election.description}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(election.startDate).toLocaleDateString()} - {new Date(election.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>{totalVoters} eligible voters</span>
                    </div>
                    {election.status === 'active' && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <TrendingUp className="w-4 h-4" />
                        <span>{turnoutPercentage}% turnout ({votedCount}/{totalVoters})</span>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {election.parties.length} parties
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        {election.positions.length} positions
                      </span>
                    </div>
                    <div>
                      {election.resultsVisible ? (
                        <Eye className="w-4 h-4 text-green-600" title="Results visible" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-gray-400" title="Results hidden" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create Election Modal */}
        {showCreateModal && (
          <CreateElectionModal
            onClose={() => setShowCreateModal(false)}
            onCreate={handleCreateElection}
            schoolId={currentUser.schoolId!}
          />
        )}
      </div>
    </div>
  );
};

export default AdminElections;
