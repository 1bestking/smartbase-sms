import React, { useState } from 'react';
import * as electionService from '../../services/electionService';
import toast from 'react-hot-toast';
import { 
  Users, 
  Award, 
  TrendingUp, 
  Calendar,
  Settings,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  BarChart3,
  UserCheck,
  Flag
} from 'lucide-react';

interface Candidate {
  id: string;
  name: string;
  position: string;
  picture?: string;
  votes?: number;
}

interface Party {
  id: string;
  name: string;
  logo?: string;
  slogan: string;
  candidates: Candidate[];
}

interface EligibleVoter {
  id: string;
  name: string;
  studentId: string;
  class: string;
  hasVoted: boolean;
}

interface Election {
  id: string;
  title: string;
  description: string;
  positions: string[];
  parties: Party[];
  eligibleVoters: EligibleVoter[];
  startDate: string;
  endDate: string;
  status: 'draft' | 'active' | 'completed';
  resultsVisible: boolean;
  createdAt: string;
}

interface AdminElectionDashboardProps {
  election: Election;
  onUpdate: (election: Election) => void;
  onClose: () => void;
}

const AdminElectionDashboard: React.FC<AdminElectionDashboardProps> = ({
  election,
  onUpdate,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'parties' | 'results' | 'voters' | 'settings'>('overview');
  const [currentElection, setCurrentElection] = useState<Election>(election);

  // Calculate statistics
  const totalVoters = currentElection.eligibleVoters.length;
  const votedCount = currentElection.eligibleVoters.filter(v => v.hasVoted).length;
  const turnoutPercentage = totalVoters > 0 ? ((votedCount / totalVoters) * 100).toFixed(1) : '0';

  const handleActivateElection = () => {
    const updated = { ...currentElection, status: 'active' as const };
    setCurrentElection(updated);
    onUpdate(updated);
  };

  const handleCompleteElection = () => {
    const updated = { ...currentElection, status: 'completed' as const };
    setCurrentElection(updated);
    onUpdate(updated);
  };

  const handleToggleResults = () => {
    const updated = { ...currentElection, resultsVisible: !currentElection.resultsVisible };
    setCurrentElection(updated);
    onUpdate(updated);
  };

  const handleDeleteElection = async () => {
    if (!confirm(`Are you sure you want to delete "${currentElection.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await electionService.deleteElection(currentElection.id);
      toast.success('Election deleted successfully');
      onClose();
    } catch (error: any) {
      console.error('Error deleting election:', error);
      toast.error('Failed to delete election');
    }
  };

  // Calculate results by position
  const getResultsByPosition = () => {
    const results: Record<string, Array<{ candidate: Candidate; party: Party; votes: number }>> = {};
    
    currentElection.positions.forEach(position => {
      results[position] = [];
      currentElection.parties.forEach(party => {
        const candidate = party.candidates.find(c => c.position === position);
        if (candidate) {
          results[position].push({
            candidate,
            party,
            votes: candidate.votes || 0
          });
        }
      });
      // Sort by votes descending
      results[position].sort((a, b) => b.votes - a.votes);
    });
    
    return results;
  };

  const resultsByPosition = getResultsByPosition();

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Total Voters</p>
              <p className="text-2xl font-bold text-blue-900">{totalVoters}</p>
            </div>
            <Users className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">Voted</p>
              <p className="text-2xl font-bold text-green-900">{votedCount}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 font-medium">Turnout</p>
              <p className="text-2xl font-bold text-orange-900">{turnoutPercentage}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Parties</p>
              <p className="text-2xl font-bold text-purple-900">{currentElection.parties.length}</p>
            </div>
            <Flag className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Election Info */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Election Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${
              currentElection.status === 'active' ? 'bg-green-100 text-green-800' :
              currentElection.status === 'completed' ? 'bg-gray-100 text-gray-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {currentElection.status.charAt(0).toUpperCase() + currentElection.status.slice(1)}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-600">Positions</p>
            <p className="font-medium text-gray-900 mt-1">{currentElection.positions.length} positions</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Start Date</p>
            <p className="font-medium text-gray-900 mt-1">{new Date(currentElection.startDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">End Date</p>
            <p className="font-medium text-gray-900 mt-1">{new Date(currentElection.endDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {currentElection.status === 'draft' && (
            <button
              onClick={handleActivateElection}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Activate Election
            </button>
          )}
          {currentElection.status === 'active' && (
            <button
              onClick={handleCompleteElection}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Complete Election
            </button>
          )}
          <button
            onClick={handleToggleResults}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            {currentElection.resultsVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {currentElection.resultsVisible ? 'Hide Results' : 'Show Results'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderPartiesTab = () => (
    <div className="space-y-6">
      {currentElection.parties.map(party => (
        <div key={party.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          {/* Party Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
            <div className="flex items-center gap-4">
              {party.logo ? (
                <img src={party.logo} alt={party.name} className="w-16 h-16 rounded-full bg-white p-1" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                  <Flag className="w-8 h-8 text-blue-600" />
                </div>
              )}
              <div>
                <h3 className="text-2xl font-bold">{party.name}</h3>
                <p className="text-blue-100 italic">"{party.slogan}"</p>
              </div>
            </div>
          </div>

          {/* Candidates */}
          <div className="p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Candidates</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {party.candidates.map(candidate => (
                <div key={candidate.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    {candidate.picture ? (
                      <img src={candidate.picture} alt={candidate.name} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <Users className="w-6 h-6 text-gray-500" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{candidate.name}</p>
                      <p className="text-sm text-gray-600">{candidate.position}</p>
                    </div>
                  </div>
                  {currentElection.resultsVisible && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-sm text-gray-600">Votes: <span className="font-bold text-blue-600">{candidate.votes || 0}</span></p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderResultsTab = () => (
    <div className="space-y-6">
      {!currentElection.resultsVisible && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-3">
          <EyeOff className="w-5 h-5 text-yellow-600" />
          <p className="text-yellow-800">Results are currently hidden. Click "Show Results" to make them visible.</p>
        </div>
      )}

      {currentElection.positions.map(position => (
        <div key={position} className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Award className="w-6 h-6 text-blue-600" />
            {position}
          </h3>
          
          <div className="space-y-3">
            {resultsByPosition[position]?.map((result, index) => (
              <div key={result.candidate.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-yellow-400 text-yellow-900' :
                  index === 1 ? 'bg-gray-300 text-gray-800' :
                  index === 2 ? 'bg-orange-400 text-orange-900' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                
                {result.candidate.picture ? (
                  <img src={result.candidate.picture} alt={result.candidate.name} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    <Users className="w-6 h-6 text-gray-500" />
                  </div>
                )}
                
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{result.candidate.name}</p>
                  <p className="text-sm text-gray-600">{result.party.name}</p>
                </div>
                
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">{result.votes}</p>
                  <p className="text-sm text-gray-600">votes</p>
                </div>
                
                <div className="w-32">
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full"
                      style={{ 
                        width: `${totalVoters > 0 ? (result.votes / totalVoters) * 100 : 0}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderVotersTab = () => (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Eligible Voters</h3>
        <p className="text-sm text-gray-600 mt-1">
          {votedCount} of {totalVoters} students have voted ({turnoutPercentage}% turnout)
        </p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Student ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Class
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentElection.eligibleVoters.map((voter, index) => (
              <tr key={voter.id || voter.studentId || index} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {voter.studentId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {voter.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {voter.class}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {voter.hasVoted ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3" />
                      Voted
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      <XCircle className="w-3 h-3" />
                      Not Voted
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Election Settings</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Election Title
            </label>
            <input
              type="text"
              value={currentElection.title}
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={currentElection.description}
              disabled
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={currentElection.startDate}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={currentElection.endDate}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Positions
            </label>
            <div className="flex flex-wrap gap-2">
              {currentElection.positions.map((position, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {position}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-900 mb-2">Danger Zone</h3>
        <p className="text-sm text-red-700 mb-4">
          These actions are irreversible. Please proceed with caution.
        </p>
        <button 
          onClick={handleDeleteElection}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Delete Election
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-50 rounded-xl shadow-2xl w-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold">{currentElection.title}</h2>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>
          <p className="text-blue-100">{currentElection.description}</p>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="overflow-x-auto">
            <div className="flex gap-1 min-w-max px-4 md:px-6">
              {[
                { key: 'overview', label: 'Overview', icon: BarChart3 },
                { key: 'parties', label: 'Parties & Candidates', icon: Flag },
                { key: 'results', label: 'Results', icon: Award },
                { key: 'voters', label: 'Voters', icon: UserCheck },
                { key: 'settings', label: 'Settings', icon: Settings }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`flex items-center gap-2 px-3 md:px-4 py-3 font-medium transition-colors border-b-2 whitespace-nowrap text-sm md:text-base ${
                      activeTab === tab.key
                        ? 'text-blue-600 border-blue-600'
                        : 'text-gray-600 border-transparent hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'parties' && renderPartiesTab()}
          {activeTab === 'results' && renderResultsTab()}
          {activeTab === 'voters' && renderVotersTab()}
          {activeTab === 'settings' && renderSettingsTab()}
        </div>
      </div>
    </div>
  );
};

export default AdminElectionDashboard;
