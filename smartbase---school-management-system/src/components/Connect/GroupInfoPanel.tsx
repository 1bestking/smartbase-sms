import React, { useState } from 'react';
import {
  X,
  Users,
  UserPlus,
  UserMinus,
  Edit3,
  Image as ImageIcon,
  Trash2,
  Crown,
  Shield,
  Search,
} from 'lucide-react';
import { Conversation, User } from '../../types/connect';
import * as connectService from '../../services/connectService';
import toast from 'react-hot-toast';

interface GroupInfoPanelProps {
  conversation: Conversation;
  currentUserId: string;
  participantsMap: Map<string, User>;
  onClose: () => void;
  onUpdateConversation: () => void;
}

const GroupInfoPanel: React.FC<GroupInfoPanelProps> = React.memo(({
  conversation,
  currentUserId,
  participantsMap,
  onClose,
  onUpdateConversation,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [groupName, setGroupName] = useState(conversation.name || '');
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [description, setDescription] = useState(conversation.description || '');
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const isAdmin = conversation.admins?.includes(currentUserId);
  const isCreator = conversation.createdBy === currentUserId;
  const participants = conversation.participants
    .map((id) => participantsMap.get(id))
    .filter((user): user is User => user !== undefined);

  // Update group name
  const handleUpdateName = async () => {
    if (!groupName.trim()) {
      toast.error('Group name cannot be empty');
      return;
    }

    try {
      await connectService.updateConversation(conversation.id, {
        name: groupName.trim(),
      });
      toast.success('Group name updated');
      setIsEditingName(false);
      onUpdateConversation();
    } catch (error) {
      console.error('Error updating group name:', error);
      toast.error('Failed to update group name');
    }
  };

  // Update group description
  const handleUpdateDescription = async () => {
    try {
      await connectService.updateConversation(conversation.id, {
        description: description.trim(),
      });
      toast.success('Description updated');
      setIsEditingDescription(false);
      onUpdateConversation();
    } catch (error) {
      console.error('Error updating description:', error);
      toast.error('Failed to update description');
    }
  };

  // Update group avatar
  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const uploadResult = await connectService.uploadGroupAvatar(
        file,
        conversation.id
      );
      await connectService.updateConversation(conversation.id, {
        photoURL: uploadResult.url,
      });
      toast.success('Group photo updated');
      onUpdateConversation();
    } catch (error) {
      console.error('Error uploading group photo:', error);
      toast.error('Failed to upload group photo');
    } finally {
      setIsUploading(false);
    }
  };

  // Search users to add
  const handleSearchUsers = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const user = participantsMap.get(currentUserId);
      if (!user) return;

      const results = await connectService.searchUsers(
        user.schoolId,
        query,
        currentUserId
      );

      // Filter out users already in the conversation
      const filtered = results.filter(
        (u) => !conversation.participants.includes(u.id)
      );
      setSearchResults(filtered);
    } catch (error) {
      console.error('Error searching users:', error);
      toast.error('Failed to search users');
    } finally {
      setIsSearching(false);
    }
  };

  // Add members
  const handleAddMembers = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }

    try {
      await connectService.addParticipants(conversation.id, selectedUsers);
      toast.success(`Added ${selectedUsers.length} member(s)`);
      setShowAddMembers(false);
      setSelectedUsers([]);
      setSearchQuery('');
      setSearchResults([]);
      onUpdateConversation();
    } catch (error) {
      console.error('Error adding members:', error);
      toast.error('Failed to add members');
    }
  };

  // Remove member
  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      await connectService.removeParticipant(conversation.id, userId);
      toast.success('Member removed');
      onUpdateConversation();
    } catch (error) {
      console.error('Error removing member:', error);
      toast.error('Failed to remove member');
    }
  };

  // Toggle admin status
  const handleToggleAdmin = async (userId: string) => {
    const isCurrentlyAdmin = conversation.admins?.includes(userId);
    
    try {
      if (isCurrentlyAdmin) {
        const newAdmins = conversation.admins?.filter((id) => id !== userId) || [];
        await connectService.updateConversation(conversation.id, {
          admins: newAdmins,
        });
        toast.success('Admin privileges removed');
      } else {
        const newAdmins = [...(conversation.admins || []), userId];
        await connectService.updateConversation(conversation.id, {
          admins: newAdmins,
        });
        toast.success('Admin privileges granted');
      }
      onUpdateConversation();
    } catch (error) {
      console.error('Error toggling admin:', error);
      toast.error('Failed to update admin status');
    }
  };

  // Delete group
  const handleDeleteGroup = async () => {
    if (!confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
      return;
    }

    try {
      await connectService.deleteConversation(conversation.id);
      toast.success('Group deleted');
      onClose();
    } catch (error) {
      console.error('Error deleting group:', error);
      toast.error('Failed to delete group');
    }
  };

  // Leave group
  const handleLeaveGroup = async () => {
    if (!confirm('Are you sure you want to leave this group?')) return;

    try {
      await connectService.removeParticipant(conversation.id, currentUserId);
      toast.success('Left group');
      onClose();
    } catch (error) {
      console.error('Error leaving group:', error);
      toast.error('Failed to leave group');
    }
  };

  return (
    <div className="h-full bg-white border-l border-gray-200 flex flex-col w-full md:w-96 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          {conversation.type === 'group' ? 'Group Info' : 'Chat Info'}
        </h2>
        <button
          onClick={onClose}
          className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Group Photo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col items-center">
            <div className="relative group">
              {conversation.photoURL ? (
                <img
                  src={conversation.photoURL}
                  alt="Group"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-purple-100 flex items-center justify-center">
                  <Users className="w-12 h-12 text-purple-600" />
                </div>
              )}
              {isAdmin && (
                <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <ImageIcon className="w-6 h-6 text-white" />
                </label>
              )}
            </div>

            {/* Group Name */}
            <div className="mt-4 w-full">
              {isEditingName ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateName}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsEditingName(false);
                        setGroupName(conversation.name || '');
                      }}
                      className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <h3 className="text-xl font-semibold text-gray-900 text-center">
                    {conversation.name || 'Unnamed Group'}
                  </h3>
                  {isAdmin && (
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="p-1 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <p className="text-sm text-gray-500 mt-1">
              {participants.length} member{participants.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Description */}
        {conversation.type === 'group' && (
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-gray-700">Description</h4>
              {isAdmin && !isEditingDescription && (
                <button
                  onClick={() => setIsEditingDescription(true)}
                  className="p-1 text-gray-500 hover:bg-gray-100 rounded transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
            </div>
            {isEditingDescription ? (
              <div className="space-y-2">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Add a group description..."
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleUpdateDescription}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditingDescription(false);
                      setDescription(conversation.description || '');
                    }}
                    className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-600">
                {conversation.description || 'No description'}
              </p>
            )}
          </div>
        )}

        {/* Members List */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-gray-700">
              Members ({participants.length})
            </h4>
            {isAdmin && conversation.type === 'group' && (
              <button
                onClick={() => setShowAddMembers(!showAddMembers)}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                Add
              </button>
            )}
          </div>

          {/* Add Members Section */}
          {showAddMembers && (
            <div className="mb-4 p-4 bg-gray-50 rounded-lg space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchUsers(e.target.value)}
                  placeholder="Search users..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {isSearching && (
                <div className="text-center py-2">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {searchResults.map((user) => (
                    <label
                      key={user.id}
                      className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers([...selectedUsers, user.id]);
                          } else {
                            setSelectedUsers(selectedUsers.filter((id) => id !== user.id));
                          }
                        }}
                        className="w-4 h-4 text-blue-600"
                      />
                      <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt=""
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-semibold text-gray-600">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{user.role}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {selectedUsers.length > 0 && (
                <button
                  onClick={handleAddMembers}
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  Add {selectedUsers.length} member{selectedUsers.length !== 1 ? 's' : ''}
                </button>
              )}
            </div>
          )}

          {/* Members List */}
          <div className="space-y-2">
            {participants.map((user) => {
              const isMemberAdmin = conversation.admins?.includes(user.id);
              const isMemberCreator = conversation.createdBy === user.id;
              const canManage = isAdmin && user.id !== currentUserId && !isMemberCreator;

              return (
                <div
                  key={user.id}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt=""
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-semibold text-gray-600">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {user.name}
                      </p>
                      {isMemberCreator && (
                        <Crown className="w-4 h-4 text-yellow-500" title="Creator" />
                      )}
                      {isMemberAdmin && !isMemberCreator && (
                        <Shield className="w-4 h-4 text-blue-500" title="Admin" />
                      )}
                      {user.id === currentUserId && (
                        <span className="text-xs text-gray-500">(You)</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{user.role}</p>
                  </div>

                  {/* Member Actions */}
                  {canManage && conversation.type === 'group' && (
                    <div className="flex gap-1">
                      {isCreator && (
                        <button
                          onClick={() => handleToggleAdmin(user.id)}
                          className={`p-1.5 rounded transition-colors ${
                            isMemberAdmin
                              ? 'text-blue-600 hover:bg-blue-50'
                              : 'text-gray-400 hover:bg-gray-100'
                          }`}
                          title={isMemberAdmin ? 'Remove admin' : 'Make admin'}
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleRemoveMember(user.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Remove member"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Danger Zone */}
        {conversation.type === 'group' && (
          <div className="p-6 space-y-2">
            {isCreator ? (
              <button
                onClick={handleDeleteGroup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Group
              </button>
            ) : (
              <button
                onClick={handleLeaveGroup}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <UserMinus className="w-4 h-4" />
                Leave Group
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

GroupInfoPanel.displayName = 'GroupInfoPanel';

export default GroupInfoPanel;
