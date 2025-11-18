import React, { useState, useEffect } from 'react';
import { X, Search, Users, User as UserIcon, Check, BookOpen } from 'lucide-react';
import { User } from '../../types/connect';
import * as connectService from '../../services/connectService';
import toast from 'react-hot-toast';

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserId: string;
  schoolId: string;
  onChatCreated: (conversationId: string) => void;
}

interface Class {
  id: string;
  name: string;
  studentCount?: number;
}

const NewChatModal: React.FC<NewChatModalProps> = React.memo(({
  isOpen,
  onClose,
  currentUserId,
  schoolId,
  onChatCreated,
}) => {
  const [chatType, setChatType] = useState<'direct' | 'group'>('direct');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [availableClasses, setAvailableClasses] = useState<Class[]>([]);
  const [showClasses, setShowClasses] = useState(false);

  const roles = [
    { value: 'student', label: 'Students' },
    { value: 'teacher', label: 'Teachers' },
    { value: 'parent', label: 'Parents' },
    { value: 'staff', label: 'Staff' },
    { value: 'regOperator', label: 'Operators' },
  ];

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  // Load users and classes when modal opens or filters change
  useEffect(() => {
    if (isOpen) {
      loadUsers();
      loadClasses();
    }
  }, [isOpen, searchQuery, roleFilter]);

  const resetForm = () => {
    setSearchQuery('');
    setSelectedUsers([]);
    setGroupName('');
    setGroupDescription('');
    setChatType('direct');
    setRoleFilter([]);
  };

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const users = await connectService.searchUsers(
        schoolId,
        searchQuery,
        currentUserId,
        roleFilter.length > 0 ? roleFilter : undefined
      );
      setAvailableUsers(users);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  const loadClasses = async () => {
    try {
      const classes = await connectService.getClasses(schoolId);
      setAvailableClasses(classes);
    } catch (error) {
      console.error('Error loading classes:', error);
    }
  };

  const toggleUserSelection = (user: User) => {
    setSelectedUsers(prev => {
      const exists = prev.find(u => u.id === user.id);
      if (exists) {
        return prev.filter(u => u.id !== user.id);
      }
      // For direct chat, only allow one user
      if (chatType === 'direct') {
        return [user];
      }
      return [...prev, user];
    });
  };

  const toggleRoleFilter = (role: string) => {
    setRoleFilter(prev => {
      if (prev.includes(role)) {
        return prev.filter(r => r !== role);
      }
      return [...prev, role];
    });
  };

  const handleAddClassToGroup = async (classId: string) => {
    try {
      const classUsers = await connectService.getUsersByClass(schoolId, classId);
      setSelectedUsers(prev => {
        const existingIds = new Set(prev.map(u => u.id));
        const newUsers = classUsers.filter(u => !existingIds.has(u.id));
        return [...prev, ...newUsers];
      });
      toast.success(`Added ${classUsers.length} students from class`);
    } catch (error) {
      console.error('Error adding class:', error);
      toast.error('Failed to add class members');
    }
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one person');
      return;
    }

    if (chatType === 'group' && !groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    setIsCreating(true);
    try {
      const participantIds = [
        currentUserId,
        ...selectedUsers.map(u => u.id)
      ];

      const conversationId = await connectService.createConversation(
        {
          type: chatType,
          name: chatType === 'group' ? groupName.trim() : undefined,
          description: chatType === 'group' ? groupDescription.trim() : undefined,
          participants: participantIds,
        },
        currentUserId,
        schoolId
      );

      toast.success(chatType === 'direct' ? 'Chat created!' : 'Group created!');
      onChatCreated(conversationId);
      onClose();
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast.error('Failed to create conversation');
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              New {chatType === 'direct' ? 'Chat' : 'Group'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Type Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                setChatType('direct');
                setSelectedUsers([]);
              }}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                chatType === 'direct'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <UserIcon className="w-4 h-4 inline-block mr-2" />
              Direct Chat
            </button>
            <button
              onClick={() => setChatType('group')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                chatType === 'group'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Users className="w-4 h-4 inline-block mr-2" />
              Group Chat
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Group Info (only for group chats) */}
          {chatType === 'group' && (
            <div className="space-y-3 pb-4 border-b border-gray-200">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Group Name *
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter group name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={50}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                  placeholder="Enter group description"
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  maxLength={200}
                />
              </div>
            </div>
          )}

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Role
            </label>
            <div className="flex flex-wrap gap-2">
              {roles.map((role) => (
                <button
                  key={role.value}
                  onClick={() => toggleRoleFilter(role.value)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    roleFilter.includes(role.value)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {role.label}
                </button>
              ))}
              {roleFilter.length > 0 && (
                <button
                  onClick={() => setRoleFilter([])}
                  className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Add Entire Class (Group chat only) */}
          {chatType === 'group' && availableClasses.length > 0 && (
            <div>
              <button
                onClick={() => setShowClasses(!showClasses)}
                className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 mb-2"
              >
                <BookOpen className="w-4 h-4" />
                {showClasses ? 'Hide Classes' : 'Add Entire Class'}
              </button>
              
              {showClasses && (
                <div className="grid grid-cols-2 gap-2">
                  {availableClasses.map((cls) => (
                    <button
                      key={cls.id}
                      onClick={() => handleAddClassToGroup(cls.id)}
                      className="px-3 py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium flex items-center justify-between"
                    >
                      <span>{cls.name || cls.className || `Grade ${cls.grade}`}</span>
                      <Users className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Selected Users */}
          {selectedUsers.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm font-medium text-blue-900 mb-2">
                Selected ({selectedUsers.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center gap-2 bg-white px-3 py-1 rounded-full text-sm"
                  >
                    <span className="font-medium text-gray-900">{user.name}</span>
                    <span className="text-xs text-gray-500">({user.role})</span>
                    <button
                      onClick={() => toggleUserSelection(user)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User List */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              {chatType === 'direct' ? 'Select a person to chat with' : 'Add members to group'}
            </p>
            
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading users...</p>
              </div>
            ) : availableUsers.length === 0 ? (
              <div className="text-center py-8">
                <UserIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">No users found</p>
              </div>
            ) : (
              <div className="space-y-1 max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                {availableUsers.map((user) => {
                  const isSelected = selectedUsers.some(u => u.id === user.id);
                  return (
                    <button
                      key={user.id}
                      onClick={() => toggleUserSelection(user)}
                      className={`w-full p-3 flex items-center justify-between hover:bg-gray-50 transition-colors ${
                        isSelected ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          {user.photoURL ? (
                            <img
                              src={user.photoURL}
                              alt={user.name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-semibold text-gray-600">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-gray-900">{user.name}</p>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <span className="inline-block text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-1">
                            {user.role}
                            {user.className && ` • ${user.className}`}
                          </span>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            disabled={isCreating}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={selectedUsers.length === 0 || (chatType === 'group' && !groupName.trim()) || isCreating}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isCreating ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                Creating...
              </>
            ) : (
              <>Create {chatType === 'direct' ? 'Chat' : 'Group'}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

NewChatModal.displayName = 'NewChatModal';

export default NewChatModal;
