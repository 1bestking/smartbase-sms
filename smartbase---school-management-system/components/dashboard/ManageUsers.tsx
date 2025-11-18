import React, { useState, useMemo } from 'react';
import Card from '../ui/Card';
import DataTable, { Column } from '../ui/DataTable';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Spinner from '../ui/Spinner';
// FIX: Corrected import path for User and UserRole types.
import { User, UserRole, PaymentRecord, FeeDefinition } from '../types';
import { useUsers } from '../../src/hooks/useUsers';
import { storage } from '../../src/config/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { PencilSquareIcon } from '../icons/PencilSquareIcon';
import { UserGroupIcon } from '../icons/UserGroupIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { LockClosedIcon } from '../icons/LockClosedIcon';
import { LockOpenIcon } from '../icons/LockOpenIcon';
import { EyeIcon } from '../icons/EyeIcon';
import EditUserModal from './EditUserModal';
import UserDetailModal from './UserDetailModal';
import StudentProfileModal from '../../src/components/superAdmin/StudentProfileModal';
import AdvancedUserForm from './AdvancedUserFormNew';
import StudentPaymentSummary from './StudentPaymentSummary';
import { ArrowLeftIcon } from '../icons/ArrowLeftIcon';
import TeacherAssignmentForm from './TeacherAssignmentForm';
import { useStudentAutoLink } from '../../hooks/useStudentAutoLink';
import { createApprovalRequest } from '../../src/services/approvalRequestService';

interface ManageUsersProps {
  users?: User[]; // Optional now, will use Firebase hook
  setUsers?: React.Dispatch<React.SetStateAction<User[]>>; // Optional
  currentUserRole: UserRole;
  currentUser?: User; // Current logged in user
  allPayments?: PaymentRecord[];
  feeDefinitions?: FeeDefinition[];
  useFirebase?: boolean; // Toggle Firebase integration
  onNavigateToAcademics?: (context: {
    classIndex: number;
    subjectName: string;
    className: string;
    teacherId: string;
    teacherName: string;
  }) => void;
  selectedTemplateFromAcademics?: { id: string; name: string; elements: any[] } | null;
}

const ManageUsers: React.FC<ManageUsersProps> = ({ 
  users: propUsers, 
  setUsers: setPropUsers, 
  currentUserRole,
  currentUser: propCurrentUser,
  allPayments = [], 
  feeDefinitions = [],
  useFirebase = true,
  onNavigateToAcademics,
  selectedTemplateFromAcademics
}) => {
  const currentUser = propCurrentUser;
  const schoolId = currentUser?.schoolId || 'school-1';
  
  // Use Firebase hook if enabled
  const { 
    users: firebaseUsers, 
    loading: loadingUsers,
    createUser: createFirebaseUser,
    updateUser: updateFirebaseUser,
    deleteUser: deleteFirebaseUser,
    toggleUserStatus: toggleFirebaseUserStatus,
  } = useUsers({ 
    schoolId, 
    realtime: useFirebase 
  });
  
  // Use Firebase users or prop users
  const users = useFirebase ? firebaseUsers : (propUsers || []);
  const setUsers = useFirebase ? () => {} : (setPropUsers || (() => {}));
  
  // Student auto-linking hook
  const { linkStudentToTeacher } = useStudentAutoLink();
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [userToInteract, setUserToInteract] = useState<User | null>(null);
  const [viewingStudent, setViewingStudent] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAssignClassesModalOpen, setIsAssignClassesModalOpen] = useState(false);
  const [teacherToAssign, setTeacherToAssign] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    let usersToShow = users;
    if (currentUserRole === 'regOperator') {
        usersToShow = users.filter(u => ['student', 'teacher', 'parent', 'staff'].includes(u.role));
    }
    return usersToShow.filter(user =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm, currentUserRole]);

  const handleEdit = (user: User) => {
    setUserToInteract(user);
    setIsEditModalOpen(true);
  };
  
  const handleViewDetails = (user: User) => {
    if (currentUserRole === 'regOperator' && user.role === 'student') {
        setViewingStudent(user);
    } else {
        setUserToInteract(user);
        setIsDetailModalOpen(true);
    }
  };
  
  const handleDelete = async (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;
    
    // For regOperator, create approval request instead of direct deletion
    if (currentUserRole === 'regOperator' && currentUser) {
      if (window.confirm(`Submit request to delete ${userToDelete.name}? This will require admin approval.`)) {
        try {
          await createApprovalRequest({
            type: 'user_delete',
            schoolId: currentUser.schoolId!,
            requestedBy: currentUser.id!,
            requestedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Unknown',
            requestedByEmail: currentUser.email!,
            targetUserId: userId,
            targetUserName: userToDelete.name,
            targetUserEmail: userToDelete.email,
            targetUserRole: userToDelete.role,
            requestTitle: `Delete User: ${userToDelete.name}`,
            requestDescription: `Request to delete ${userToDelete.role} user ${userToDelete.email}`,
          });
          
          alert('✅ Delete request submitted! Waiting for admin approval.');
        } catch (error) {
          console.error('Error submitting delete request:', error);
          alert('Failed to submit delete request. Please try again.');
        }
      }
    } else {
      // For admin, allow direct deletion
      if (window.confirm('Are you sure you want to delete this user?')) {
        if (useFirebase) {
          await deleteFirebaseUser(userId);
        } else {
          setUsers(users.filter(u => u.id !== userId));
        }
      }
    }
  };
  
  const handleToggleBlock = async (user: User) => {
    const newStatus = user.status === 'Blocked' ? 'Active' : 'Blocked';
    const action = newStatus === 'Blocked' ? 'block' : 'unblock';
    
    // For regOperator, create approval request instead of direct action
    if (currentUserRole === 'regOperator' && currentUser) {
      if (window.confirm(`Submit request to ${action} ${user.name}? This will require admin approval.`)) {
        try {
          await createApprovalRequest({
            type: 'user_status_change',
            schoolId: currentUser.schoolId!,
            requestedBy: currentUser.id!,
            requestedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Unknown',
            requestedByEmail: currentUser.email!,
            targetUserId: user.id,
            targetUserName: user.name,
            targetUserEmail: user.email,
            targetUserRole: user.role,
            requestTitle: `${newStatus === 'Blocked' ? 'Block' : 'Unblock'} User: ${user.name}`,
            requestDescription: `Request to ${action} user`,
            changes: {
              before: { status: user.status },
              after: { status: newStatus },
            },
          });
          
          alert(`✅ ${action.charAt(0).toUpperCase() + action.slice(1)} request submitted! Waiting for admin approval.`);
        } catch (error) {
          console.error(`Error submitting ${action} request:`, error);
          alert(`Failed to submit ${action} request. Please try again.`);
        }
      }
    } else {
      // For admin, allow direct status change
      if (useFirebase) {
        await toggleFirebaseUserStatus(user.id, user.status);
      } else {
        setUsers(users.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
      }
    }
  };
  
  const handleSaveUser = async (userToSave: User) => {
    // For regOperator, create approval request instead of direct edit
    if (currentUserRole === 'regOperator' && currentUser) {
      const originalUser = users.find(u => u.id === userToSave.id);
      if (!originalUser) return;
      
      try {
        // Determine what changed
        const changedFields: string[] = [];
        const before: any = {};
        const after: any = {};
        
        Object.keys(userToSave).forEach(key => {
          if (JSON.stringify(originalUser[key as keyof User]) !== JSON.stringify(userToSave[key as keyof User])) {
            changedFields.push(key);
            before[key] = originalUser[key as keyof User];
            after[key] = userToSave[key as keyof User];
          }
        });
        
        await createApprovalRequest({
          type: 'user_edit',
          schoolId: currentUser.schoolId!,
          requestedBy: currentUser.id!,
          requestedByName: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.name || 'Unknown',
          requestedByEmail: currentUser.email!,
          targetUserId: userToSave.id,
          targetUserName: userToSave.name,
          targetUserEmail: userToSave.email,
          targetUserRole: userToSave.role,
          requestTitle: `Edit User: ${userToSave.name}`,
          requestDescription: `Request to update user information (${changedFields.join(', ')})`,
          changes: {
            before,
            after,
            fields: changedFields,
          },
        });
        
        alert('✅ Edit request submitted! Waiting for admin approval.');
        setIsEditModalOpen(false);
      } catch (error) {
        console.error('Error submitting edit request:', error);
        alert('Failed to submit edit request. Please try again.');
      }
    } else {
      // For admin, allow direct edit
      if (useFirebase) {
        await updateFirebaseUser(userToSave.id, userToSave);
      } else {
        setUsers(users.map(u => u.id === userToSave.id ? userToSave : u));
      }
      setIsEditModalOpen(false);
    }
  };
  
  const handleAddUser = async (userToAdd: User, payment?: number) => {
    if (useFirebase) {
      try {
        console.log('Creating user with schoolId:', schoolId);
        console.log('Current user:', currentUser);
        console.log('User to add:', userToAdd);
        
        const nameParts = userToAdd.name.split(' ');
        const firstName = userToAdd.firstName || nameParts[0] || '';
        const lastName = userToAdd.lastName || nameParts.slice(1).join(' ') || nameParts[0] || '';
        
        console.log('Extracted names:', { firstName, lastName });
        
        // Upload profile picture if provided
        let avatarUrl = userToAdd.avatar;
        if (userToAdd.photoFile) {
          try {
            const fileExtension = userToAdd.photoFile.name.split('.').pop();
            const fileName = `avatars/${schoolId}/${Date.now()}_${firstName}_${lastName}.${fileExtension}`;
            const storageRef = ref(storage, fileName);
            
            console.log('Uploading profile picture...');
            const snapshot = await uploadBytes(storageRef, userToAdd.photoFile);
            avatarUrl = await getDownloadURL(snapshot.ref);
            console.log('Profile picture uploaded:', avatarUrl);
          } catch (uploadError) {
            console.error('Error uploading profile picture:', uploadError);
            // Continue with default avatar if upload fails
          }
        }
        
        const newUserId = await createFirebaseUser({
          email: userToAdd.email,
          password: userToAdd.password, // Pass the password from the form
          firstName: firstName,
          lastName: lastName,
          role: userToAdd.role,
          schoolId,
          phoneNumber: userToAdd.phoneNumber,
          grade: userToAdd.grade,
          avatar: avatarUrl, // Include the uploaded avatar URL
        });
        
        console.log('✅ User created with Firebase UID:', newUserId);
        
        // Auto-link student to teachers if creating a student
        // IMPORTANT: Only proceed if we have a valid Firebase UID from the Cloud Function
        if (userToAdd.role === 'student' && userToAdd.grade && newUserId && typeof newUserId === 'string') {
          try {
            console.log('🔗 Attempting to auto-link student:', newUserId, 'to grade:', userToAdd.grade);
            await linkStudentToTeacher(newUserId, schoolId, userToAdd.grade);
            console.log('✅ Student auto-linked to teachers');
          } catch (linkError) {
            console.error('❌ Failed to auto-link student:', linkError);
            // Don't fail the whole operation if auto-link fails
            // The student is created successfully, just not auto-linked
          }
        } else if (userToAdd.role === 'student') {
          console.warn('⚠️ Student creation succeeded but auto-linking skipped. Reason:', {
            hasGrade: !!userToAdd.grade,
            hasValidUserId: !!(newUserId && typeof newUserId === 'string'),
            userId: newUserId
          });
        }
      } catch (error) {
        console.error('Error creating user:', error);
      }
    } else {
      setUsers(prev => [userToAdd, ...prev]);
    }
    setIsAddModalOpen(false);
  };

  const columns: Column<User>[] = [
    {
      header: 'Name',
      accessor: (user) => (
        <div className="flex items-center">
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-10 h-10 rounded-full mr-4 object-cover" 
              onError={(e) => {
                console.error('Failed to load avatar:', user.avatar);
                // Fallback to generated avatar on error
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=150&background=random`;
              }}
            />
            <div>
                 <button 
                    onClick={() => user.role === 'student' && currentUserRole === 'regOperator' ? setViewingStudent(user) : handleViewDetails(user)} 
                    className="font-medium text-neutral-800 dark:text-neutral-100 text-left hover:underline"
                >
                    {user.name}
                </button>
                <p className="text-xs text-neutral-500">{user.email}</p>
            </div>
        </div>
      ),
      sortable: false,
    },
    {
      header: 'Role',
      accessor: (user) => <span className="capitalize">{user.role.replace(/([A-Z])/g, ' $1').trim()}</span>,
      sortable: true,
    },
    {
      header: 'Status',
      accessor: (user: User) => (
        <Badge color={user.status === 'Active' ? 'success' : user.status === 'Blocked' ? 'error' : 'secondary'}>{user.status}</Badge>
      ),
      sortable: false,
    },
    {
      header: 'Last Login',
      accessor: (user) => new Date(user.lastLogin).toLocaleDateString(),
      sortable: true,
    },
    {
      header: 'Actions',
      accessor: (user: User) => (
        <div className="flex space-x-1">
          <Button variant="ghost" size="sm" onClick={() => handleViewDetails(user)} title="View Details"><EyeIcon className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => handleEdit(user)} title="Edit User"><PencilSquareIcon className="w-4 h-4" /></Button>
          {user.role === 'teacher' && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setTeacherToAssign(user);
                setIsAssignClassesModalOpen(true);
              }} 
              title="Assign Classes & Subjects"
              className="text-blue-600 hover:text-blue-800"
            >
              📚
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => handleToggleBlock(user)} title={user.status === 'Blocked' ? 'Unblock User' : 'Block User'}>
            {user.status === 'Blocked' ? <LockOpenIcon className="w-4 h-4 text-emerald-500" /> : <LockClosedIcon className="w-4 h-4 text-amber-500" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(user.id)} title="Delete User"><TrashIcon className="w-4 h-4 text-red-500" /></Button>
        </div>
      ),
      sortable: false,
    },
  ];

  if (viewingStudent) {
    return (
      <Card className="p-6">
        <Button variant="secondary" onClick={() => setViewingStudent(null)} className="mb-4">
          <ArrowLeftIcon className="w-4 h-4 mr-2"/>
          Back to User List
        </Button>
        <StudentPaymentSummary 
          student={viewingStudent} 
          payments={allPayments.filter(p => p.studentId === viewingStudent.id)}
          feeDefinitions={feeDefinitions}
          allUsers={users}
        />
      </Card>
    );
  }

  // Show loading spinner while fetching users
  if (loadingUsers && useFirebase) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-64">
          <Spinner size="lg" />
          <span className="ml-3 text-neutral-600 dark:text-neutral-400">Loading users...</span>
        </div>
      </Card>
    );
  }

  return (
    <>
      {userToInteract && <EditUserModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={handleSaveUser} user={userToInteract} />}
      {userToInteract && userToInteract.role === 'student' ? (
        <StudentProfileModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          studentId={userToInteract.id}
          studentData={{
            firstName: userToInteract.firstName || userToInteract.name.split(' ')[0] || '',
            lastName: userToInteract.lastName || userToInteract.name.split(' ').slice(1).join(' ') || '',
            email: userToInteract.email,
            schoolName: currentUser?.schoolName || 'School',
            schoolId: userToInteract.schoolId || schoolId,
            avatar: userToInteract.avatar,
            grade: userToInteract.grade,
          }}
        />
      ) : (
        userToInteract && <UserDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} user={userToInteract} />
      )}
      <AdvancedUserForm
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAddUser={handleAddUser} 
        currentUserRole={currentUserRole} 
        currentUser={currentUser} 
      />
      
      {/* Teacher Assignment Modal */}
      {isAssignClassesModalOpen && teacherToAssign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <TeacherAssignmentForm
              teacherId={teacherToAssign.id}
              teacherName={`${teacherToAssign.firstName || ''} ${teacherToAssign.lastName || ''}`.trim() || teacherToAssign.name}
              schoolId={schoolId}
              adminId={currentUser?.id || ''}
              existingAssignments={(teacherToAssign as any).assignedClasses || []}
              onSuccess={() => {
                setIsAssignClassesModalOpen(false);
                setTeacherToAssign(null);
              }}
              onCancel={() => {
                setIsAssignClassesModalOpen(false);
                setTeacherToAssign(null);
              }}
              onNavigateToTemplates={onNavigateToAcademics}
              selectedTemplateFromAcademics={selectedTemplateFromAcademics}
            />
          </div>
        </div>
      )}
      
      <Card className="p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <UserGroupIcon className="w-6 h-6 mr-3 text-primary-500" />
              User Management
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              View, add, and manage all users in the system.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Input 
                placeholder="Search users..." 
                className="max-w-xs" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
            <Button onClick={() => setIsAddModalOpen(true)}>Add New User</Button>
          </div>
        </div>
        <DataTable columns={columns} data={filteredUsers} />
      </Card>
    </>
  );
};

export default ManageUsers;