import React, { useState, useEffect } from 'react';
import { User } from '../../../types';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

interface MultiplayerInvitationProps {
  currentUser: User;
  onBack: () => void;
  onMatchStart: (opponentId: string, matchId: string) => void;
}

interface Student {
  id: string;
  name: string;
  grade: number;
  level: number;
  avatar?: string;
  status: 'online' | 'offline' | 'in-game';
}

interface Invitation {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  timestamp: number;
  expiresAt: number;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
}

const MultiplayerInvitation: React.FC<MultiplayerInvitationProps> = ({ currentUser, onBack, onMatchStart }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [sentInvitations, setSentInvitations] = useState<Invitation[]>([]);
  const [receivedInvitations, setReceivedInvitations] = useState<Invitation[]>([]);
  const [activeTab, setActiveTab] = useState<'search' | 'invites'>('search');

  // Mock students data - replace with Firestore query
  useEffect(() => {
    const mockStudents: Student[] = [
      { id: 'student-1', name: 'John Doe', grade: 10, level: 12, status: 'online' },
      { id: 'student-2', name: 'Jane Smith', grade: 10, level: 18, status: 'online' },
      { id: 'student-3', name: 'Michael Johnson', grade: 9, level: 8, status: 'offline' },
      { id: 'student-4', name: 'Emily Brown', grade: 10, level: 22, status: 'in-game' },
      { id: 'student-5', name: 'David Wilson', grade: 11, level: 15, status: 'online' },
      { id: 'student-6', name: 'Sarah Davis', grade: 10, level: 14, status: 'online' },
      { id: 'student-7', name: 'James Martinez', grade: 9, level: 10, status: 'offline' },
      { id: 'student-8', name: 'Lisa Anderson', grade: 10, level: 20, status: 'online' }
    ].filter(s => s.id !== currentUser.id);

    setStudents(mockStudents);
    setFilteredStudents(mockStudents);

    // Mock received invitations
    const mockReceived: Invitation[] = [
      {
        id: 'inv-1',
        fromUserId: 'student-2',
        fromUserName: 'Jane Smith',
        toUserId: currentUser.id,
        timestamp: Date.now() - 60000,
        expiresAt: Date.now() + 240000,
        status: 'pending'
      }
    ];
    setReceivedInvitations(mockReceived);
  }, [currentUser.id]);

  // Filter students based on search query
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = students.filter(student =>
        student.name.toLowerCase().includes(query) ||
        student.grade.toString().includes(query)
      );
      setFilteredStudents(filtered);
    }
  }, [searchQuery, students]);

  // Clean up expired invitations
  useEffect(() => {
    const interval = setInterval(() => {
      setSentInvitations(prev =>
        prev.map(inv =>
          inv.expiresAt < Date.now() && inv.status === 'pending'
            ? { ...inv, status: 'expired' as const }
            : inv
        )
      );
      setReceivedInvitations(prev =>
        prev.map(inv =>
          inv.expiresAt < Date.now() && inv.status === 'pending'
            ? { ...inv, status: 'expired' as const }
            : inv
        )
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const sendInvitation = (studentId: string, studentName: string) => {
    // Check if invitation already sent
    const existing = sentInvitations.find(
      inv => inv.toUserId === studentId && inv.status === 'pending'
    );
    if (existing) {
      alert('You already sent an invitation to this student!');
      return;
    }

    const newInvitation: Invitation = {
      id: `inv-${Date.now()}`,
      fromUserId: currentUser.id,
      fromUserName: currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`,
      toUserId: studentId,
      timestamp: Date.now(),
      expiresAt: Date.now() + 300000, // 5 minutes
      status: 'pending'
    };

    setSentInvitations(prev => [...prev, newInvitation]);
    
    // TODO: Save to Firestore
    // await addDoc(collection(db, 'quizInvitations'), newInvitation);

    // Show success message
    alert(`Invitation sent to ${studentName}! They have 5 minutes to respond.`);
  };

  const acceptInvitation = (invitation: Invitation) => {
    // Update invitation status
    setReceivedInvitations(prev =>
      prev.map(inv =>
        inv.id === invitation.id ? { ...inv, status: 'accepted' as const } : inv
      )
    );

    // Create match ID
    const matchId = `match-${Date.now()}`;

    // TODO: Create match in Firestore
    // await addDoc(collection(db, 'activeMatches'), {
    //   matchId,
    //   player1: invitation.fromUserId,
    //   player2: currentUser.id,
    //   status: 'ready',
    //   createdAt: Date.now()
    // });

    // Start the match
    onMatchStart(invitation.fromUserId, matchId);
  };

  const declineInvitation = (invitationId: string) => {
    setReceivedInvitations(prev =>
      prev.map(inv =>
        inv.id === invitationId ? { ...inv, status: 'declined' as const } : inv
      )
    );

    // TODO: Update in Firestore
  };

  const cancelInvitation = (invitationId: string) => {
    setSentInvitations(prev =>
      prev.map(inv =>
        inv.id === invitationId ? { ...inv, status: 'declined' as const } : inv
      )
    );

    // TODO: Update in Firestore
  };

  const getTimeRemaining = (expiresAt: number): string => {
    const remaining = Math.max(0, expiresAt - Date.now());
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const pendingReceived = receivedInvitations.filter(inv => inv.status === 'pending');
  const pendingSent = sentInvitations.filter(inv => inv.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
            Multiplayer Battle ⚔️
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Challenge your friends to a quiz battle!
          </p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          ← Back to Hub
        </Button>
      </div>

      {/* Pending Invitations Alert */}
      {pendingReceived.length > 0 && (
        <Card className="p-6 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-2 border-purple-400">
          <div className="flex items-center gap-4">
            <div className="text-5xl">🎮</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                {pendingReceived.length} Battle {pendingReceived.length === 1 ? 'Request' : 'Requests'} Waiting!
              </h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Students want to challenge you to a quiz battle
              </p>
            </div>
            <Button onClick={() => setActiveTab('invites')}>
              View Invites
            </Button>
          </div>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
        <button
          onClick={() => setActiveTab('search')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'search'
              ? 'border-b-2 border-primary-500'
              : ''
          }`}
          style={{
            color: activeTab === 'search' ? 'var(--primary-color)' : 'var(--text-secondary)'
          }}
        >
          Find Players {filteredStudents.filter(s => s.status === 'online').length > 0 && (
            <span className="ml-2 px-2 py-1 rounded-full bg-green-500 text-white text-xs">
              {filteredStudents.filter(s => s.status === 'online').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('invites')}
          className={`px-6 py-3 font-semibold transition-colors ${
            activeTab === 'invites'
              ? 'border-b-2 border-primary-500'
              : ''
          }`}
          style={{
            color: activeTab === 'invites' ? 'var(--primary-color)' : 'var(--text-secondary)'
          }}
        >
          Invitations {(pendingReceived.length + pendingSent.length) > 0 && (
            <span className="ml-2 px-2 py-1 rounded-full bg-red-500 text-white text-xs">
              {pendingReceived.length + pendingSent.length}
            </span>
          )}
        </button>
      </div>

      {/* Search Tab */}
      {activeTab === 'search' && (
        <div className="space-y-6">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students by name or grade..."
              className="w-full px-4 py-3 pl-12 rounded-lg border"
              style={{
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--surface-color)',
                color: 'var(--text-primary)'
              }}
            />
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5"
              style={{ color: 'var(--text-secondary)' }}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Students List */}
          {filteredStudents.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>
                No students found matching your search
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStudents.map(student => {
                const inviteSent = sentInvitations.find(
                  inv => inv.toUserId === student.id && inv.status === 'pending'
                );

                return (
                  <Card key={student.id} className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                        {student.name.charAt(0)}
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold" style={{ color: 'var(--text-primary)' }}>
                            {student.name}
                          </h4>
                          <span
                            className={`w-3 h-3 rounded-full ${
                              student.status === 'online' ? 'bg-green-500' :
                              student.status === 'in-game' ? 'bg-yellow-500' :
                              'bg-gray-400'
                            }`}
                            title={student.status}
                          />
                        </div>
                        <div className="flex gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <span>Grade {student.grade}</span>
                          <span>•</span>
                          <span>Level {student.level}</span>
                          <span>•</span>
                          <span className="capitalize">{student.status}</span>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div>
                        {inviteSent ? (
                          <div className="text-center">
                            <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                              Expires in
                            </div>
                            <div className="font-mono font-bold text-orange-600">
                              {getTimeRemaining(inviteSent.expiresAt)}
                            </div>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => cancelInvitation(inviteSent.id)}
                              className="mt-2"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : student.status === 'in-game' ? (
                          <Button variant="secondary" size="sm" disabled>
                            In Game
                          </Button>
                        ) : student.status === 'offline' ? (
                          <Button variant="secondary" size="sm" disabled>
                            Offline
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => sendInvitation(student.id, student.name)}
                          >
                            Challenge
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Invitations Tab */}
      {activeTab === 'invites' && (
        <div className="space-y-6">
          {/* Received Invitations */}
          <div>
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Received Invitations ({pendingReceived.length})
            </h3>
            {pendingReceived.length === 0 ? (
              <Card className="p-8 text-center">
                <div className="text-5xl mb-3">📭</div>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No pending invitations
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {pendingReceived.map(invitation => (
                  <Card key={invitation.id} className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-4xl">⚔️</div>
                        <div>
                          <h4 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                            {invitation.fromUserName} challenged you!
                          </h4>
                          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            Expires in: <span className="font-mono font-bold text-orange-600">
                              {getTimeRemaining(invitation.expiresAt)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => acceptInvitation(invitation)}>
                          Accept Battle
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => declineInvitation(invitation.id)}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Sent Invitations */}
          <div>
            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
              Sent Invitations ({pendingSent.length})
            </h3>
            {pendingSent.length === 0 ? (
              <Card className="p-8 text-center">
                <div className="text-5xl mb-3">📤</div>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No pending sent invitations
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {pendingSent.map(invitation => {
                  const student = students.find(s => s.id === invitation.toUserId);
                  return (
                    <Card key={invitation.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl">⏳</div>
                          <div>
                            <h4 className="font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                              Waiting for {student?.name || 'Student'}
                            </h4>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                              Expires in: <span className="font-mono font-bold text-orange-600">
                                {getTimeRemaining(invitation.expiresAt)}
                              </span>
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="secondary"
                          onClick={() => cancelInvitation(invitation.id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiplayerInvitation;
