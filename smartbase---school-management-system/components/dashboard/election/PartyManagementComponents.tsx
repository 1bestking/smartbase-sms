import React, { useState } from 'react';
import { Election, Party, PartyMember, CreatePartyDTO, CreatePartyMemberDTO } from '../../../src/types/election';
import * as electionService from '../../../src/services/electionService';
import toast from 'react-hot-toast';

// Parties Tab Component
export const PartiesTab: React.FC<{ election: Election; onUpdate: () => void }> = ({ election, onUpdate }) => {
  const [showAddParty, setShowAddParty] = useState(false);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);

  const handleDeleteParty = async (partyId: string) => {
    if (!confirm('Are you sure you want to delete this party? All members will be removed.')) return;
    
    try {
      await electionService.deleteParty(election.id, partyId);
      toast.success('Party deleted successfully');
      onUpdate();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete party');
    }
  };

  const handleDeleteMember = async (partyId: string, memberId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;
    
    try {
      await electionService.removePartyMember(election.id, partyId, memberId);
      toast.success('Member removed successfully');
      onUpdate();
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove member');
    }
  };

  if (election.electionType !== 'party-based') {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-400">
          This election is not party-based. Switch to the Candidates tab to manage candidates.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Manage Parties
        </h2>
        <button
          onClick={() => setShowAddParty(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          + Add Party
        </button>
      </div>

      {(!election.parties || election.parties.length === 0) ? (
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-12 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            No Parties Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Add your first party to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {election.parties.map((party) => (
            <div
              key={party.id}
              className="bg-white dark:bg-gray-700 rounded-xl shadow-lg overflow-hidden border-2"
              style={{ borderColor: party.color || '#3B82F6' }}
            >
              {/* Party Header */}
              <div
                className="p-6 text-white"
                style={{ background: `linear-gradient(135deg, ${party.color || '#3B82F6'}, ${party.color ? `${party.color}dd` : '#1E40AF'})` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    {party.logoURL && (
                      <img
                        src={party.logoURL}
                        alt={party.name}
                        className="w-16 h-16 rounded-full bg-white object-cover"
                      />
                    )}
                    <div>
                      <h3 className="text-2xl font-bold">{party.name}</h3>
                      <p className="text-sm opacity-90 italic">"{party.slogan}"</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteParty(party.id)}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition"
                  >
                    🗑️
                  </button>
                </div>
                {party.manifesto && (
                  <p className="mt-4 text-sm opacity-90">{party.manifesto}</p>
                )}
                <div className="mt-4 flex items-center gap-4 text-sm">
                  <span className="bg-white/20 px-3 py-1 rounded-full">
                    {party.members?.length || 0} Members
                  </span>
                  <span className="bg-white/20 px-3 py-1 rounded-full">
                    {party.voteCount} Votes
                  </span>
                </div>
              </div>

              {/* Party Members */}
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Party Members
                  </h4>
                  <button
                    onClick={() => {
                      setSelectedParty(party);
                      setShowAddMember(true);
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    + Add Member
                  </button>
                </div>
                
                {(!party.members || party.members.length === 0) ? (
                  <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-4">
                    No members yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {party.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={member.photoURL}
                            alt={member.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {member.name}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {member.role} {member.class && `• ${member.class}`}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteMember(party.id, member.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddParty && (
        <AddPartyModal
          electionId={election.id}
          onClose={() => setShowAddParty(false)}
          onSuccess={() => {
            setShowAddParty(false);
            onUpdate();
          }}
        />
      )}

      {showAddMember && selectedParty && (
        <AddPartyMemberModal
          electionId={election.id}
          party={selectedParty}
          onClose={() => {
            setShowAddMember(false);
            setSelectedParty(null);
          }}
          onSuccess={() => {
            setShowAddMember(false);
            setSelectedParty(null);
            onUpdate();
          }}
        />
      )}
    </div>
  );
};

// Add Party Modal
const AddPartyModal: React.FC<{
  electionId: string;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ electionId, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    slogan: '',
    manifesto: '',
    color: '#3B82F6',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.slogan) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const partyData: CreatePartyDTO = {
        ...formData,
        logo: logoFile || undefined,
      };
      
      await electionService.addParty(electionId, partyData);
      toast.success('Party added successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add party');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Add New Party
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Party Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Progressive Student Party"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Party Slogan *
            </label>
            <input
              type="text"
              value={formData.slogan}
              onChange={(e) => setFormData({ ...formData, slogan: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Change We Can Believe In"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Manifesto
            </label>
            <textarea
              value={formData.manifesto}
              onChange={(e) => setFormData({ ...formData, manifesto: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Party vision and promises..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Party Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="h-10 w-20 rounded cursor-pointer"
              />
              <span className="text-gray-600 dark:text-gray-400">{formData.color}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Party Logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Adding...' : 'Add Party'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add Party Member Modal
const AddPartyMemberModal: React.FC<{
  electionId: string;
  party: Party;
  onClose: () => void;
  onSuccess: () => void;
}> = ({ electionId, party, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    biography: '',
    class: '',
    studentId: '',
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.role || !formData.studentId || !photoFile) {
      toast.error('Please fill in all required fields and upload a photo');
      return;
    }

    setLoading(true);
    try {
      const memberData: CreatePartyMemberDTO = {
        ...formData,
        photo: photoFile,
      };
      
      await electionService.addPartyMember(electionId, party.id, memberData);
      toast.success('Member added successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Add Member to {party.name}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
          {party.slogan}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Member Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Full name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Role/Position *
            </label>
            <input
              type="text"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., President, Vice President"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Student ID *
            </label>
            <input
              type="text"
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Student ID number"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Class
            </label>
            <input
              type="text"
              value={formData.class}
              onChange={(e) => setFormData({ ...formData, class: e.target.value })}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Grade 12A"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Biography
            </label>
            <textarea
              value={formData.biography}
              onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              placeholder="Brief biography..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Photo *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
