import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot,
  increment,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../src/config/firebase';

// ==================== TYPES ====================

export interface QuizQuestion {
  id: string;
  subject: 'math' | 'science' | 'english' | 'social-studies' | 'physics' | 'chemistry' | 'biology' | 'general-knowledge';
  difficulty: 'easy' | 'medium' | 'hard';
  gameType: 'solo-quiz' | 'multiplayer' | 'time-attack' | 'survival' | 'boss-battle' | 'brain-games';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
  createdBy: string;
  createdAt: any;
  isActive: boolean;
  timesAnswered: number;
  timesCorrect: number;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  gameType: string;
  subject?: string;
  difficulty?: string;
  requirements: {
    questionsToAnswer?: number;
    minimumScore?: number;
    timeLimit?: number;
    streakRequired?: number;
  };
  rewards: {
    xp: number;
    points: number;
    badges?: string[];
  };
  startDate: any;
  endDate: any;
  isActive: boolean;
  participants: number;
  completions: number;
  createdBy: string;
  createdAt: any;
}

export interface PlayerStats {
  userId: string;
  level: number;
  xp: number;
  totalPoints: number;
  quizzesTaken: number;
  questionsAnswered: number;
  questionsCorrect: number;
  accuracy: number;
  streak: number;
  lastPlayedDate: any;
  badges: string[];
  achievements: string[];
  rank: string;
  fraudFlags: number;
  suspiciousActivities: any[];
}

export interface GameSession {
  id: string;
  userId: string;
  userName: string;
  gameType: string;
  subject?: string;
  difficulty?: string;
  startTime: any;
  endTime?: any;
  questions: string[];
  answers: number[];
  correctAnswers: number[];
  score: number;
  xpEarned: number;
  completed: boolean;
  abandoned: boolean;
  fraudDetected: boolean;
  fraudReasons: string[];
  timeTaken: number;
  averageTimePerQuestion: number;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  level: number;
  xp: number;
  totalPoints: number;
  accuracy: number;
  rank: number;
  grade?: number;
  schoolId: string;
  classId?: string;
  lastUpdated: any;
}

export interface StudyTopic {
  id: string;
  subject: string;
  title: string;
  description: string;
  content: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: number; // in minutes
  keyPoints: string[];
  examples: string[];
  practiceQuestions: string[];
  isActive: boolean;
  isAIGenerated: boolean;
  createdBy: string;
  createdAt: any;
  lastUpdated: any;
  viewCount: number;
  schoolId?: string;
}

// ==================== QUESTIONS MANAGEMENT ====================

export const createQuestion = async (question: Omit<QuizQuestion, 'id' | 'createdAt' | 'timesAnswered' | 'timesCorrect'>): Promise<string> => {
  try {
    const questionRef = doc(collection(db, 'quizQuestions'));
    const questionData = {
      ...question,
      createdAt: serverTimestamp(),
      timesAnswered: 0,
      timesCorrect: 0
    };
    await setDoc(questionRef, questionData);
    return questionRef.id;
  } catch (error) {
    console.error('Error creating question:', error);
    throw error;
  }
};

export const updateQuestion = async (questionId: string, updates: Partial<QuizQuestion>): Promise<void> => {
  try {
    const questionRef = doc(db, 'quizQuestions', questionId);
    await updateDoc(questionRef, updates);
  } catch (error) {
    console.error('Error updating question:', error);
    throw error;
  }
};

export const deleteQuestion = async (questionId: string): Promise<void> => {
  try {
    const questionRef = doc(db, 'quizQuestions', questionId);
    await deleteDoc(questionRef);
  } catch (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
};

export const getQuestions = async (filters: {
  subject?: string;
  difficulty?: string;
  gameType?: string;
  isActive?: boolean;
  limitCount?: number;
}): Promise<QuizQuestion[]> => {
  try {
    let q = collection(db, 'quizQuestions');
    let constraints: any[] = [];

    if (filters.subject) {
      constraints.push(where('subject', '==', filters.subject));
    }
    if (filters.difficulty) {
      constraints.push(where('difficulty', '==', filters.difficulty));
    }
    if (filters.gameType) {
      constraints.push(where('gameType', '==', filters.gameType));
    }
    if (filters.isActive !== undefined) {
      constraints.push(where('isActive', '==', filters.isActive));
    }
    if (filters.limitCount) {
      constraints.push(limit(filters.limitCount));
    }

    const querySnapshot = await getDocs(query(q, ...constraints));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as QuizQuestion));
  } catch (error) {
    console.error('Error getting questions:', error);
    throw error;
  }
};

export const getRandomQuestions = async (filters: {
  subject?: string;
  difficulty?: string;
  gameType: string;
  count: number;
}): Promise<QuizQuestion[]> => {
  try {
    const questions = await getQuestions({
      subject: filters.subject,
      difficulty: filters.difficulty,
      gameType: filters.gameType,
      isActive: true
    });

    // Shuffle and select random questions
    const shuffled = questions.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, filters.count);
  } catch (error) {
    console.error('Error getting random questions:', error);
    throw error;
  }
};

// ==================== DAILY CHALLENGES ====================

export const createDailyChallenge = async (challenge: Omit<DailyChallenge, 'id' | 'createdAt' | 'participants' | 'completions'>): Promise<string> => {
  try {
    const challengeRef = doc(collection(db, 'dailyChallenges'));
    const challengeData = {
      ...challenge,
      createdAt: serverTimestamp(),
      participants: 0,
      completions: 0
    };
    await setDoc(challengeRef, challengeData);
    return challengeRef.id;
  } catch (error) {
    console.error('Error creating daily challenge:', error);
    throw error;
  }
};

export const updateDailyChallenge = async (challengeId: string, updates: Partial<DailyChallenge>): Promise<void> => {
  try {
    const challengeRef = doc(db, 'dailyChallenges', challengeId);
    await updateDoc(challengeRef, updates);
  } catch (error) {
    console.error('Error updating daily challenge:', error);
    throw error;
  }
};

export const getActiveDailyChallenges = async (): Promise<DailyChallenge[]> => {
  try {
    const now = Timestamp.now();
    const q = query(
      collection(db, 'dailyChallenges'),
      where('isActive', '==', true),
      where('startDate', '<=', now),
      where('endDate', '>=', now)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DailyChallenge));
  } catch (error) {
    console.error('Error getting active challenges:', error);
    throw error;
  }
};

// ==================== PLAYER STATS ====================

export const getPlayerStats = async (userId: string): Promise<PlayerStats | null> => {
  try {
    const statsRef = doc(db, 'playerStats', userId);
    const statsDoc = await getDoc(statsRef);
    
    if (statsDoc.exists()) {
      return { userId, ...statsDoc.data() } as PlayerStats;
    }
    return null;
  } catch (error) {
    console.error('Error getting player stats:', error);
    throw error;
  }
};

export const initializePlayerStats = async (userId: string, userName: string, schoolId: string): Promise<void> => {
  try {
    const statsRef = doc(db, 'playerStats', userId);
    const initialStats: Omit<PlayerStats, 'userId'> = {
      level: 1,
      xp: 0,
      totalPoints: 0,
      quizzesTaken: 0,
      questionsAnswered: 0,
      questionsCorrect: 0,
      accuracy: 0,
      streak: 0,
      lastPlayedDate: serverTimestamp(),
      badges: [],
      achievements: [],
      rank: 'Beginner',
      fraudFlags: 0,
      suspiciousActivities: []
    };
    await setDoc(statsRef, initialStats);
  } catch (error) {
    console.error('Error initializing player stats:', error);
    throw error;
  }
};

export const updatePlayerStats = async (userId: string, updates: Partial<PlayerStats>): Promise<void> => {
  try {
    const statsRef = doc(db, 'playerStats', userId);
    
    // Calculate new accuracy if questions data is provided
    if (updates.questionsAnswered !== undefined && updates.questionsCorrect !== undefined) {
      updates.accuracy = Math.round((updates.questionsCorrect / updates.questionsAnswered) * 100);
    }
    
    // Calculate new level based on XP (every 1000 XP = 1 level)
    if (updates.xp !== undefined) {
      updates.level = Math.floor(updates.xp / 1000) + 1;
      
      // Update rank based on level
      if (updates.level >= 50) updates.rank = 'Legend';
      else if (updates.level >= 40) updates.rank = 'Master';
      else if (updates.level >= 30) updates.rank = 'Diamond';
      else if (updates.level >= 20) updates.rank = 'Gold Scholar';
      else if (updates.level >= 10) updates.rank = 'Silver Scholar';
      else if (updates.level >= 5) updates.rank = 'Bronze Scholar';
      else updates.rank = 'Beginner';
    }
    
    await updateDoc(statsRef, updates);
  } catch (error) {
    console.error('Error updating player stats:', error);
    throw error;
  }
};

// ==================== GAME SESSIONS ====================

export const createGameSession = async (session: Omit<GameSession, 'id' | 'endTime' | 'completed' | 'abandoned'>): Promise<string> => {
  try {
    const sessionRef = doc(collection(db, 'gameSessions'));
    const sessionData = {
      ...session,
      completed: false,
      abandoned: false,
      fraudDetected: false,
      fraudReasons: []
    };
    await setDoc(sessionRef, sessionData);
    return sessionRef.id;
  } catch (error) {
    console.error('Error creating game session:', error);
    throw error;
  }
};

export const completeGameSession = async (sessionId: string, results: {
  answers: number[];
  correctAnswers: number[];
  score: number;
  xpEarned: number;
  timeTaken: number;
}): Promise<void> => {
  try {
    const sessionRef = doc(db, 'gameSessions', sessionId);
    const session = await getDoc(sessionRef);
    
    if (!session.exists()) {
      throw new Error('Session not found');
    }
    
    const sessionData = session.data();
    const avgTimePerQuestion = results.timeTaken / results.answers.length;
    
    // Anti-cheat detection
    const fraudReasons: string[] = [];
    
    // Check for suspiciously fast answers (less than 1 second per question)
    if (avgTimePerQuestion < 1000) {
      fraudReasons.push('Suspiciously fast answers (< 1s per question)');
    }
    
    // Check for perfect score with very fast time
    const accuracy = (results.correctAnswers.filter((ans, i) => ans === results.answers[i]).length / results.answers.length) * 100;
    if (accuracy === 100 && avgTimePerQuestion < 3000) {
      fraudReasons.push('Perfect score with unusually fast time');
    }
    
    // Check for pattern in answers (all same answer)
    const uniqueAnswers = new Set(results.answers);
    if (uniqueAnswers.size === 1 && results.answers.length > 5) {
      fraudReasons.push('All answers are the same (possible bot)');
    }
    
    const updateData = {
      ...results,
      endTime: serverTimestamp(),
      completed: true,
      averageTimePerQuestion: avgTimePerQuestion,
      fraudDetected: fraudReasons.length > 0,
      fraudReasons
    };
    
    await updateDoc(sessionRef, updateData);
    
    // If fraud detected, flag the player
    if (fraudReasons.length > 0) {
      const statsRef = doc(db, 'playerStats', sessionData.userId);
      await updateDoc(statsRef, {
        fraudFlags: increment(1),
        suspiciousActivities: [...(sessionData.suspiciousActivities || []), {
          sessionId,
          timestamp: serverTimestamp(),
          reasons: fraudReasons
        }]
      });
    }
  } catch (error) {
    console.error('Error completing game session:', error);
    throw error;
  }
};

export const abandonGameSession = async (sessionId: string): Promise<void> => {
  try {
    const sessionRef = doc(db, 'gameSessions', sessionId);
    await updateDoc(sessionRef, {
      abandoned: true,
      endTime: serverTimestamp()
    });
  } catch (error) {
    console.error('Error abandoning game session:', error);
    throw error;
  }
};

// ==================== LEADERBOARDS ====================

export const updateLeaderboard = async (userId: string, userName: string, schoolId: string, classId: string | undefined, grade: number | undefined): Promise<void> => {
  try {
    const stats = await getPlayerStats(userId);
    if (!stats) return;
    
    // Update school leaderboard
    const schoolLeaderboardRef = doc(db, 'leaderboards', `school_${schoolId}`, 'entries', userId);
    await setDoc(schoolLeaderboardRef, {
      userId,
      userName,
      level: stats.level,
      xp: stats.xp,
      totalPoints: stats.totalPoints,
      accuracy: stats.accuracy,
      schoolId,
      classId,
      grade,
      lastUpdated: serverTimestamp()
    });
    
    // Update class leaderboard if classId exists
    if (classId) {
      const classLeaderboardRef = doc(db, 'leaderboards', `class_${classId}`, 'entries', userId);
      await setDoc(classLeaderboardRef, {
        userId,
        userName,
        level: stats.level,
        xp: stats.xp,
        totalPoints: stats.totalPoints,
        accuracy: stats.accuracy,
        schoolId,
        classId,
        grade,
        lastUpdated: serverTimestamp()
      });
    }
    
    // Update global leaderboard
    const globalLeaderboardRef = doc(db, 'leaderboards', 'global', 'entries', userId);
    await setDoc(globalLeaderboardRef, {
      userId,
      userName,
      level: stats.level,
      xp: stats.xp,
      totalPoints: stats.totalPoints,
      accuracy: stats.accuracy,
      schoolId,
      grade,
      lastUpdated: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating leaderboard:', error);
    throw error;
  }
};

export const getLeaderboard = async (scope: 'school' | 'class' | 'global', scopeId: string, limitCount: number = 50): Promise<LeaderboardEntry[]> => {
  try {
    const leaderboardId = scope === 'global' ? 'global' : `${scope}_${scopeId}`;
    const q = query(
      collection(db, 'leaderboards', leaderboardId, 'entries'),
      orderBy('xp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const entries = querySnapshot.docs.map((doc, index) => ({
      ...doc.data(),
      rank: index + 1
    } as LeaderboardEntry));
    
    return entries;
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    throw error;
  }
};

// ==================== REAL-TIME LISTENERS ====================

export const listenToPlayerStats = (userId: string, callback: (stats: PlayerStats | null) => void): () => void => {
  const statsRef = doc(db, 'playerStats', userId);
  return onSnapshot(statsRef, (doc) => {
    if (doc.exists()) {
      callback({ userId, ...doc.data() } as PlayerStats);
    } else {
      callback(null);
    }
  });
};

export const listenToLeaderboard = (scope: 'school' | 'class' | 'global', scopeId: string, callback: (entries: LeaderboardEntry[]) => void): () => void => {
  const leaderboardId = scope === 'global' ? 'global' : `${scope}_${scopeId}`;
  const q = query(
    collection(db, 'leaderboards', leaderboardId, 'entries'),
    orderBy('xp', 'desc'),
    limit(50)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const entries = querySnapshot.docs.map((doc, index) => ({
      ...doc.data(),
      rank: index + 1
    } as LeaderboardEntry));
    callback(entries);
  });
};

export const listenToActiveChallenges = (callback: (challenges: DailyChallenge[]) => void): () => void => {
  const now = Timestamp.now();
  const q = query(
    collection(db, 'dailyChallenges'),
    where('isActive', '==', true),
    where('startDate', '<=', now)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const challenges = querySnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as DailyChallenge))
      .filter(challenge => challenge.endDate >= now);
    callback(challenges);
  });
};

// ==================== ADMIN ANALYTICS ====================

export const getAdminAnalytics = async (schoolId?: string): Promise<{
  totalPlayers: number;
  activePlayers: number;
  totalGamesPlayed: number;
  averageAccuracy: number;
  fraudAttempts: number;
  activeQuestions: number;
  activeChallenges: number;
}> => {
  try {
    // Get player stats
    let statsQuery = collection(db, 'playerStats');
    const statsSnapshot = await getDocs(statsQuery);
    const players = statsSnapshot.docs.map(doc => doc.data() as PlayerStats);
    
    // Get active players (played in last 7 days)
    const sevenDaysAgo = Timestamp.fromMillis(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activePlayers = players.filter(p => p.lastPlayedDate && p.lastPlayedDate >= sevenDaysAgo);
    
    // Calculate average accuracy
    const totalAccuracy = players.reduce((sum, p) => sum + (p.accuracy || 0), 0);
    const averageAccuracy = players.length > 0 ? Math.round(totalAccuracy / players.length) : 0;
    
    // Count fraud attempts
    const fraudAttempts = players.reduce((sum, p) => sum + (p.fraudFlags || 0), 0);
    
    // Get total games played
    const sessionsSnapshot = await getDocs(collection(db, 'gameSessions'));
    const totalGamesPlayed = sessionsSnapshot.size;
    
    // Get active questions
    const questionsQuery = query(collection(db, 'quizQuestions'), where('isActive', '==', true));
    const questionsSnapshot = await getDocs(questionsQuery);
    
    // Get active challenges
    const now = Timestamp.now();
    const challengesQuery = query(
      collection(db, 'dailyChallenges'),
      where('isActive', '==', true),
      where('startDate', '<=', now)
    );
    const challengesSnapshot = await getDocs(challengesQuery);
    
    return {
      totalPlayers: players.length,
      activePlayers: activePlayers.length,
      totalGamesPlayed,
      averageAccuracy,
      fraudAttempts,
      activeQuestions: questionsSnapshot.size,
      activeChallenges: challengesSnapshot.size
    };
  } catch (error) {
    console.error('Error getting admin analytics:', error);
    throw error;
  }
};

// ==================== STUDY RESOURCES MANAGEMENT ====================

export const createStudyTopic = async (topic: Omit<StudyTopic, 'id' | 'createdAt' | 'lastUpdated' | 'viewCount'>): Promise<string> => {
  try {
    const topicRef = doc(collection(db, 'studyTopics'));
    const topicData = {
      ...topic,
      createdAt: serverTimestamp(),
      lastUpdated: serverTimestamp(),
      viewCount: 0
    };
    await setDoc(topicRef, topicData);
    return topicRef.id;
  } catch (error) {
    console.error('Error creating study topic:', error);
    throw error;
  }
};

export const updateStudyTopic = async (topicId: string, updates: Partial<StudyTopic>): Promise<void> => {
  try {
    const topicRef = doc(db, 'studyTopics', topicId);
    await updateDoc(topicRef, {
      ...updates,
      lastUpdated: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating study topic:', error);
    throw error;
  }
};

export const deleteStudyTopic = async (topicId: string): Promise<void> => {
  try {
    const topicRef = doc(db, 'studyTopics', topicId);
    await deleteDoc(topicRef);
  } catch (error) {
    console.error('Error deleting study topic:', error);
    throw error;
  }
};

export const getStudyTopics = async (filters: {
  subject?: string;
  difficulty?: string;
  isActive?: boolean;
  schoolId?: string;
}): Promise<StudyTopic[]> => {
  try {
    let q = collection(db, 'studyTopics');
    let constraints: any[] = [];

    if (filters.subject) {
      constraints.push(where('subject', '==', filters.subject));
    }
    if (filters.difficulty) {
      constraints.push(where('difficulty', '==', filters.difficulty));
    }
    if (filters.isActive !== undefined) {
      constraints.push(where('isActive', '==', filters.isActive));
    }
    if (filters.schoolId) {
      constraints.push(where('schoolId', '==', filters.schoolId));
    }

    constraints.push(orderBy('createdAt', 'desc'));

    const querySnapshot = await getDocs(query(q, ...constraints));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudyTopic));
  } catch (error) {
    console.error('Error getting study topics:', error);
    throw error;
  }
};

export const getStudyTopic = async (topicId: string): Promise<StudyTopic | null> => {
  try {
    const topicRef = doc(db, 'studyTopics', topicId);
    const topicDoc = await getDoc(topicRef);
    
    if (topicDoc.exists()) {
      // Increment view count
      await updateDoc(topicRef, {
        viewCount: increment(1)
      });
      
      return { id: topicDoc.id, ...topicDoc.data() } as StudyTopic;
    }
    return null;
  } catch (error) {
    console.error('Error getting study topic:', error);
    throw error;
  }
};

export const toggleTopicActive = async (topicId: string, isActive: boolean): Promise<void> => {
  try {
    await updateStudyTopic(topicId, { isActive });
  } catch (error) {
    console.error('Error toggling topic active:', error);
    throw error;
  }
};

export const listenToStudyTopics = (filters: {
  subject?: string;
  isActive?: boolean;
  schoolId?: string;
}, callback: (topics: StudyTopic[]) => void): () => void => {
  let q = collection(db, 'studyTopics');
  let constraints: any[] = [];

  if (filters.subject) {
    constraints.push(where('subject', '==', filters.subject));
  }
  if (filters.isActive !== undefined) {
    constraints.push(where('isActive', '==', filters.isActive));
  }
  if (filters.schoolId) {
    constraints.push(where('schoolId', '==', filters.schoolId));
  }

  constraints.push(orderBy('createdAt', 'desc'));

  return onSnapshot(query(q, ...constraints), (querySnapshot) => {
    const topics = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StudyTopic));
    callback(topics);
  });
};

export default {
  // Questions
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestions,
  getRandomQuestions,
  
  // Daily Challenges
  createDailyChallenge,
  updateDailyChallenge,
  getActiveDailyChallenges,
  
  // Player Stats
  getPlayerStats,
  initializePlayerStats,
  updatePlayerStats,
  
  // Game Sessions
  createGameSession,
  completeGameSession,
  abandonGameSession,
  
  // Leaderboards
  updateLeaderboard,
  getLeaderboard,
  
  // Real-time listeners
  listenToPlayerStats,
  listenToLeaderboard,
  listenToActiveChallenges,
  
  // Admin
  getAdminAnalytics,
  
  // Study Resources
  createStudyTopic,
  updateStudyTopic,
  deleteStudyTopic,
  getStudyTopics,
  getStudyTopic,
  toggleTopicActive,
  listenToStudyTopics
};
