import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  Timestamp,
  increment,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import {
  Election,
  Candidate,
  Party,
  PartyMember,
  Vote,
  ElectionResults,
  CreateElectionDTO,
  CreateCandidateDTO,
  CreatePartyDTO,
  CreatePartyMemberDTO,
  VoteRecord,
} from '../types/election';

// Collection references
const ELECTIONS_COLLECTION = 'elections';
const VOTES_COLLECTION = 'votes';
const VOTER_RECORDS_COLLECTION = 'voterRecords';

// Helper to convert Firestore timestamp to Date
const timestampToDate = (timestamp: any): Date => {
  if (timestamp?.toDate) {
    return timestamp.toDate();
  }
  return new Date(timestamp);
};

// ====================
// ELECTION OPERATIONS
// ====================

export const createElection = async (
  data: CreateElectionDTO,
  schoolId: string,
  createdBy: string
): Promise<string> => {
  // First, create the election document to get an ID
  const tempElectionData = {
    title: data.title,
    description: data.description,
    electionType: data.electionType,
    positions: data.positions,
    schoolId,
    createdBy,
    status: 'draft',
    candidates: [],
    parties: [],
    votedVoters: [],
    eligibleVoters: data.eligibleVoters,
    totalEligibleVoters: data.eligibleVoters.length,
    totalVotes: 0,
    resultsVisible: data.resultsVisible || false,
    startDate: Timestamp.fromDate(data.startDate),
    endDate: Timestamp.fromDate(data.endDate),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, ELECTIONS_COLLECTION), tempElectionData);
  const electionId = docRef.id;

  // Handle party-based elections with file uploads
  if (data.electionType === 'party-based' && (data as any).parties) {
    const partiesWithFiles = (data as any).parties;
    const processedParties = [];

    for (const party of partiesWithFiles) {
      let logoURL = party.logoURL || '';
      
      // Upload party logo if it's a File object
      if (party.logoFile && party.logoFile instanceof File) {
        logoURL = await uploadPartyLogo(party.logoFile, electionId, party.name);
      }

      // Process candidates and upload their photos
      const processedCandidates = [];
      if (party.candidates) {
        for (const candidate of party.candidates) {
          let photoURL = candidate.photoURL || '';
          
          // Upload candidate photo if it's a File object
          if (candidate.photoFile && candidate.photoFile instanceof File) {
            photoURL = await uploadCandidatePhoto(
              candidate.photoFile,
              electionId,
              candidate.name
            );
          }

          processedCandidates.push({
            id: `candidate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: candidate.name,
            position: candidate.position,
            photoURL,
            biography: candidate.biography || '',
            manifesto: candidate.manifesto || '',
            class: candidate.class || '',
            voteCount: 0,
            createdAt: new Date(),
          });
        }
      }

      processedParties.push({
        id: party.id || `party_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: party.name,
        slogan: party.slogan || '',
        logoURL,
        color: party.color || '#3B82F6',
        manifesto: party.manifesto || '',
        members: [],
        candidates: processedCandidates,
        voteCount: 0,
        createdAt: new Date(),
      });
    }

    // Update the election with processed parties
    await updateDoc(docRef, {
      parties: processedParties,
      updatedAt: serverTimestamp(),
    });
  }

  return electionId;
};

export const updateElection = async (
  electionId: string,
  updates: Partial<Election>
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const updateData: any = {
    ...updates,
    updatedAt: serverTimestamp(),
  };

  // Convert dates if present
  if (updates.startDate) {
    updateData.startDate = Timestamp.fromDate(updates.startDate);
  }
  if (updates.endDate) {
    updateData.endDate = Timestamp.fromDate(updates.endDate);
  }

  await updateDoc(electionRef, updateData);
};

export const deleteElection = async (electionId: string): Promise<void> => {
  // Soft delete - mark as deleted instead of actually deleting
  // This preserves votes and audit trails while hiding the election from UI
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  await updateDoc(electionRef, {
    status: 'deleted',
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getElection = async (electionId: string): Promise<Election | null> => {
  const electionDoc = await getDoc(doc(db, ELECTIONS_COLLECTION, electionId));
  if (!electionDoc.exists()) return null;

  const data = electionDoc.data();
  return {
    id: electionDoc.id,
    ...data,
    startDate: timestampToDate(data.startDate),
    endDate: timestampToDate(data.endDate),
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
  } as Election;
};

export const getElectionsBySchool = async (schoolId: string): Promise<Election[]> => {
  const q = query(
    collection(db, ELECTIONS_COLLECTION),
    where('schoolId', '==', schoolId),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        startDate: timestampToDate(data.startDate),
        endDate: timestampToDate(data.endDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as Election;
    })
    .filter((election) => election.status !== 'deleted'); // Filter out soft-deleted elections
};

export const getActiveElections = async (schoolId: string): Promise<Election[]> => {
  console.log('🔍 [getActiveElections] Querying for schoolId:', schoolId);
  
  // Query for active elections only
  const q = query(
    collection(db, ELECTIONS_COLLECTION),
    where('schoolId', '==', schoolId),
    where('status', '==', 'active')
  );

  const snapshot = await getDocs(q);
  console.log('📊 [getActiveElections] Found documents:', snapshot.docs.length);
  
  // Return all active elections without date filtering
  // This allows students to see all active elections regardless of start/end dates
  const elections = snapshot.docs
    .map((doc) => {
      const data = doc.data();
      console.log('📄 [getActiveElections] Election doc:', doc.id, '- Status:', data.status);
      return {
        id: doc.id,
        ...data,
        startDate: timestampToDate(data.startDate),
        endDate: timestampToDate(data.endDate),
        createdAt: timestampToDate(data.createdAt),
        updatedAt: timestampToDate(data.updatedAt),
      } as Election;
    });
  
  console.log('✅ [getActiveElections] Returning elections:', elections.length);
  return elections;
};

// Real-time listener for elections
export const subscribeToElections = (
  schoolId: string,
  callback: (elections: Election[]) => void
): (() => void) => {
  const q = query(
    collection(db, ELECTIONS_COLLECTION),
    where('schoolId', '==', schoolId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(q, (snapshot) => {
    const elections = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          startDate: timestampToDate(data.startDate),
          endDate: timestampToDate(data.endDate),
          createdAt: timestampToDate(data.createdAt),
          updatedAt: timestampToDate(data.updatedAt),
        } as Election;
      })
      .filter((election) => election.status !== 'deleted'); // Filter out soft-deleted elections
    callback(elections);
  });
};

// ====================
// CANDIDATE OPERATIONS
// ====================

export const uploadCandidatePhoto = async (
  file: File,
  electionId: string,
  candidateName: string
): Promise<string> => {
  const timestamp = Date.now();
  const sanitizedName = candidateName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${sanitizedName}_${timestamp}`;
  const storageRef = ref(storage, `elections/${electionId}/candidates/${filename}`);

  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};

export const addCandidate = async (
  electionId: string,
  candidateData: CreateCandidateDTO
): Promise<void> => {
  // Upload photo
  const photoURL = await uploadCandidatePhoto(
    candidateData.photo,
    electionId,
    candidateData.name
  );

  // Get current election
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const candidates = election.candidates || [];

  // Create new candidate
  const newCandidate: Candidate = {
    id: `candidate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: candidateData.name,
    position: candidateData.position,
    photoURL,
    biography: candidateData.biography,
    manifesto: candidateData.manifesto,
    class: candidateData.class,
    voteCount: 0,
    createdAt: new Date(),
  };

  // Update election with new candidate
  await updateDoc(electionRef, {
    candidates: [...candidates, newCandidate],
    updatedAt: serverTimestamp(),
  });
};

export const updateCandidate = async (
  electionId: string,
  candidateId: string,
  updates: Partial<Candidate>
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const candidates = election.candidates || [];
  
  const updatedCandidates = candidates.map((candidate: Candidate) => {
    if (candidate.id === candidateId) {
      return { ...candidate, ...updates };
    }
    return candidate;
  });

  await updateDoc(electionRef, {
    candidates: updatedCandidates,
    updatedAt: serverTimestamp(),
  });
};

export const deleteCandidate = async (
  electionId: string,
  candidateId: string
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const candidates = election.candidates || [];
  
  // Find and delete candidate photo from storage
  const candidate = candidates.find((c: Candidate) => c.id === candidateId);
  if (candidate?.photoURL) {
    try {
      const photoRef = ref(storage, candidate.photoURL);
      await deleteObject(photoRef);
    } catch (error) {
      console.error('Error deleting candidate photo:', error);
    }
  }

  // Remove candidate from election
  const updatedCandidates = candidates.filter((c: Candidate) => c.id !== candidateId);

  await updateDoc(electionRef, {
    candidates: updatedCandidates,
    updatedAt: serverTimestamp(),
  });
};

// ====================
// PARTY OPERATIONS
// ====================

export const uploadPartyLogo = async (
  file: File,
  electionId: string,
  partyName: string
): Promise<string> => {
  const timestamp = Date.now();
  const sanitizedName = partyName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${sanitizedName}_${timestamp}`;
  const storageRef = ref(storage, `elections/${electionId}/parties/${filename}`);

  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};

export const uploadPartyMemberPhoto = async (
  file: File,
  electionId: string,
  partyId: string,
  memberName: string
): Promise<string> => {
  const timestamp = Date.now();
  const sanitizedName = memberName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${sanitizedName}_${timestamp}`;
  const storageRef = ref(storage, `elections/${electionId}/parties/${partyId}/members/${filename}`);

  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};

export const addParty = async (
  electionId: string,
  partyData: CreatePartyDTO
): Promise<string> => {
  // Upload logo if provided
  let logoURL = '';
  if (partyData.logo) {
    logoURL = await uploadPartyLogo(partyData.logo, electionId, partyData.name);
  }

  // Get current election
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];

  // Create new party
  const newParty: Party = {
    id: `party_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: partyData.name,
    slogan: partyData.slogan,
    logoURL,
    color: partyData.color || '#3B82F6',
    manifesto: partyData.manifesto,
    members: [],
    voteCount: 0,
    createdAt: new Date(),
  };

  // Update election with new party
  await updateDoc(electionRef, {
    parties: [...parties, newParty],
    updatedAt: serverTimestamp(),
  });

  return newParty.id;
};

export const updateParty = async (
  electionId: string,
  partyId: string,
  updates: Partial<Party>
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];
  
  const updatedParties = parties.map((party: Party) => {
    if (party.id === partyId) {
      return { ...party, ...updates };
    }
    return party;
  });

  await updateDoc(electionRef, {
    parties: updatedParties,
    updatedAt: serverTimestamp(),
  });
};

export const deleteParty = async (
  electionId: string,
  partyId: string
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];
  
  // Find and delete party logo and member photos from storage
  const party = parties.find((p: Party) => p.id === partyId);
  if (party) {
    // Delete party logo
    if (party.logoURL) {
      try {
        const logoRef = ref(storage, party.logoURL);
        await deleteObject(logoRef);
      } catch (error) {
        console.error('Error deleting party logo:', error);
      }
    }

    // Delete member photos
    for (const member of party.members || []) {
      if (member.photoURL) {
        try {
          const photoRef = ref(storage, member.photoURL);
          await deleteObject(photoRef);
        } catch (error) {
          console.error('Error deleting member photo:', error);
        }
      }
    }
  }

  // Remove party from election
  const updatedParties = parties.filter((p: Party) => p.id !== partyId);

  await updateDoc(electionRef, {
    parties: updatedParties,
    updatedAt: serverTimestamp(),
  });
};

export const addPartyMember = async (
  electionId: string,
  partyId: string,
  memberData: CreatePartyMemberDTO
): Promise<void> => {
  // Upload member photo
  const photoURL = await uploadPartyMemberPhoto(
    memberData.photo,
    electionId,
    partyId,
    memberData.name
  );

  // Get current election
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];
  
  // Find the party and add member
  const updatedParties = parties.map((party: Party) => {
    if (party.id === partyId) {
      const newMember: PartyMember = {
        id: `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: memberData.name,
        role: memberData.role,
        photoURL,
        biography: memberData.biography,
        class: memberData.class,
        studentId: memberData.studentId,
        addedAt: new Date(),
      };
      
      return {
        ...party,
        members: [...(party.members || []), newMember],
      };
    }
    return party;
  });

  await updateDoc(electionRef, {
    parties: updatedParties,
    updatedAt: serverTimestamp(),
  });
};

export const updatePartyMember = async (
  electionId: string,
  partyId: string,
  memberId: string,
  updates: Partial<PartyMember>
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];
  
  const updatedParties = parties.map((party: Party) => {
    if (party.id === partyId) {
      const updatedMembers = (party.members || []).map((member: PartyMember) => {
        if (member.id === memberId) {
          return { ...member, ...updates };
        }
        return member;
      });
      return { ...party, members: updatedMembers };
    }
    return party;
  });

  await updateDoc(electionRef, {
    parties: updatedParties,
    updatedAt: serverTimestamp(),
  });
};

export const removePartyMember = async (
  electionId: string,
  partyId: string,
  memberId: string
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  const parties = election.parties || [];
  
  // Find party and member, delete photo
  const party = parties.find((p: Party) => p.id === partyId);
  if (party) {
    const member = party.members?.find((m: PartyMember) => m.id === memberId);
    if (member?.photoURL) {
      try {
        const photoRef = ref(storage, member.photoURL);
        await deleteObject(photoRef);
      } catch (error) {
        console.error('Error deleting member photo:', error);
      }
    }
  }

  const updatedParties = parties.map((party: Party) => {
    if (party.id === partyId) {
      const updatedMembers = (party.members || []).filter(
        (member: PartyMember) => member.id !== memberId
      );
      return { ...party, members: updatedMembers };
    }
    return party;
  });

  await updateDoc(electionRef, {
    parties: updatedParties,
    updatedAt: serverTimestamp(),
  });
};

// ====================
// VOTING OPERATIONS
// ====================

export const hasVoted = async (
  electionId: string,
  voterId: string,
  position: string
): Promise<boolean> => {
  const voterRecordId = `${electionId}_${voterId}_${position}`;
  const voterRecordDoc = await getDoc(
    doc(db, VOTER_RECORDS_COLLECTION, voterRecordId)
  );
  return voterRecordDoc.exists();
};

// Simplified castVote for party-candidate elections
export const castVote = async (
  electionId: string,
  voterId: string,
  votes: Record<string, string> // { position: candidateId }
): Promise<void> => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  
  // Check if election is active
  if (election.status !== 'active') {
    throw new Error('Election is not active');
  }
  
  // Check if already voted
  const eligibleVoters = election.eligibleVoters || [];
  const voter = eligibleVoters.find((v: any) => v.id === voterId);
  
  if (!voter) {
    throw new Error('You are not eligible to vote in this election');
  }
  
  if (voter.hasVoted) {
    throw new Error('You have already voted in this election');
  }

  // Update candidate vote counts
  const updatedParties = election.parties.map((party: any) => ({
    ...party,
    candidates: party.candidates.map((candidate: any) => {
      // Check if this candidate got a vote
      const gotVote = Object.values(votes).includes(candidate.id);
      return {
        ...candidate,
        votes: (candidate.votes || 0) + (gotVote ? 1 : 0)
      };
    })
  }));
  
  // Mark voter as voted
  const updatedEligibleVoters = eligibleVoters.map((v: any) => 
    v.id === voterId ? { ...v, hasVoted: true } : v
  );

  // Use batch for atomic update
  const batch = writeBatch(db);
  
  // Update election with new vote counts
  batch.update(electionRef, {
    parties: updatedParties,
    eligibleVoters: updatedEligibleVoters,
    updatedAt: serverTimestamp(),
  });
  
  // Store individual votes (optional, for audit trail)
  Object.entries(votes).forEach(([position, candidateId]) => {
    const voteRef = doc(collection(db, VOTES_COLLECTION));
    batch.set(voteRef, {
      electionId,
      voterId,
      position,
      candidateId,
      timestamp: serverTimestamp(),
    });
  });
  
  await batch.commit();
};

// Legacy function - kept for backward compatibility
export const castVoteLegacy = async (
  electionId: string,
  voterId: string,
  voterName: string,
  voterStudentId: string,
  schoolId: string,
  candidateId?: string,
  partyId?: string,
  position?: string
): Promise<void> => {
  // Get election to check type
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);
  const electionDoc = await getDoc(electionRef);
  
  if (!electionDoc.exists()) {
    throw new Error('Election not found');
  }

  const election = electionDoc.data();
  
  // Check if already voted
  const votedVoters = election.votedVoters || [];
  if (votedVoters.includes(voterId)) {
    if (!election.allowRevote) {
      throw new Error('You have already voted in this election');
    }
  }

  // For position-based, check if voted for this position
  if (position) {
    const alreadyVoted = await hasVoted(electionId, voterId, position);
    if (alreadyVoted && !election.allowRevote) {
      throw new Error('You have already voted for this position');
    }
  }

  const batch = writeBatch(db);

  // Create vote record - only include defined fields
  const voteData: any = {
    electionId,
    voterId,
    voterName,
    voterStudentId,
    schoolId,
    verified: !election.requireVerification,
    timestamp: serverTimestamp(),
  };
  
  // Only add optional fields if they have values
  if (candidateId) voteData.candidateId = candidateId;
  if (partyId) voteData.partyId = partyId;
  if (position) voteData.position = position;
  
  const voteRef = doc(collection(db, VOTES_COLLECTION));
  batch.set(voteRef, voteData);

  // Create voter record to prevent double voting
  if (position) {
    const voterRecordData: VoteRecord = {
      electionId,
      candidateId: candidateId || '',
      position,
      timestamp: new Date(),
    };
    const voterRecordId = `${electionId}_${voterId}_${position}`;
    const voterRecordRef = doc(db, VOTER_RECORDS_COLLECTION, voterRecordId);
    batch.set(voterRecordRef, {
      ...voterRecordData,
      timestamp: serverTimestamp(),
    });
  }

  // Update vote counts
  if (election.electionType === 'party-based' && partyId) {
    console.log('🗳️ [castVoteLegacy] Recording party vote for party:', partyId);
    
    // Update party vote count
    const parties = election.parties || [];
    const updatedParties = parties.map((party: any) => {
      if (party.id === partyId) {
        const newVoteCount = (party.voteCount || 0) + 1;
        console.log('✅ [castVoteLegacy] Party', party.name, 'vote count:', party.voteCount || 0, '→', newVoteCount);
        return { ...party, voteCount: newVoteCount };
      }
      return party;
    });

    console.log('💾 [castVoteLegacy] Updating election with new vote data');
    batch.update(electionRef, {
      parties: updatedParties,
      votedVoters: votedVoters.includes(voterId) 
        ? votedVoters 
        : [...votedVoters, voterId],
      totalVotes: increment(1),
      updatedAt: serverTimestamp(),
    });
    
    console.log('✅ [castVoteLegacy] Batch prepared. Total voters who voted will be:', votedVoters.length + 1);
  } else if (candidateId) {
    // Update candidate vote count (position-based)
    const candidates = election.candidates || [];
    
    const updatedCandidates = candidates.map((candidate: Candidate) => {
      if (candidate.id === candidateId) {
        return { ...candidate, voteCount: candidate.voteCount + 1 };
      }
      return candidate;
    });

    batch.update(electionRef, {
      candidates: updatedCandidates,
      votedVoters: votedVoters.includes(voterId) 
        ? votedVoters 
        : [...votedVoters, voterId],
      totalVotes: increment(1),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    console.log('💾 [castVoteLegacy] Committing batch write...');
    await batch.commit();
    console.log('✅ [castVoteLegacy] Batch committed successfully!');
    
    // Verify the update
    const updatedDoc = await getDoc(electionRef);
    if (updatedDoc.exists()) {
      const updatedData = updatedDoc.data();
      console.log('🔍 [castVoteLegacy] Verification - votedVoters count:', updatedData.votedVoters?.length);
      console.log('🔍 [castVoteLegacy] Verification - totalVotes:', updatedData.totalVotes);
    }
  } catch (error) {
    console.error('❌ [castVoteLegacy] Batch commit failed:', error);
    throw error;
  }
};

export const getVotesByElection = async (electionId: string): Promise<Vote[]> => {
  const q = query(
    collection(db, VOTES_COLLECTION),
    where('electionId', '==', electionId),
    orderBy('timestamp', 'desc')
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      timestamp: timestampToDate(data.timestamp),
    } as Vote;
  });
};

export const getUserVotes = async (
  electionId: string,
  voterId: string
): Promise<VoteRecord[]> => {
  const q = query(
    collection(db, VOTER_RECORDS_COLLECTION),
    where('electionId', '==', electionId),
    where('__name__', '>=', `${electionId}_${voterId}_`),
    where('__name__', '<', `${electionId}_${voterId}_\uf8ff`)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      ...data,
      timestamp: timestampToDate(data.timestamp),
    } as VoteRecord;
  });
};

// ====================
// RESULTS & ANALYTICS
// ====================

export const calculateElectionResults = async (
  electionId: string
): Promise<ElectionResults> => {
  const election = await getElection(electionId);
  if (!election) {
    throw new Error('Election not found');
  }

  const totalVoters = election.eligibleVoters.length;
  const totalVotes = election.totalVotes;
  const turnoutPercentage = totalVoters > 0 ? (totalVotes / totalVoters) * 100 : 0;

  const resultsByPosition: ElectionResults['resultsByPosition'] = {};

  // Group candidates by position
  election.positions.forEach((position) => {
    const positionCandidates = election.candidates.filter(
      (c) => c.position === position
    );

    const candidatesWithPercentage = positionCandidates.map((candidate) => ({
      id: candidate.id,
      name: candidate.name,
      voteCount: candidate.voteCount,
      percentage:
        totalVotes > 0 ? (candidate.voteCount / totalVotes) * 100 : 0,
      photoURL: candidate.photoURL,
    }));

    // Sort by vote count
    candidatesWithPercentage.sort((a, b) => b.voteCount - a.voteCount);

    // Determine winner (highest votes)
    const winner =
      candidatesWithPercentage.length > 0 && candidatesWithPercentage[0].voteCount > 0
        ? candidatesWithPercentage[0]
        : undefined;

    resultsByPosition[position] = {
      candidates: candidatesWithPercentage,
      winner,
    };
  });

  return {
    electionId: election.id,
    electionTitle: election.title,
    totalVotes,
    totalVoters,
    turnoutPercentage,
    resultsByPosition,
    updatedAt: new Date(),
  };
};

// Real-time listener for election results
export const subscribeToElectionResults = (
  electionId: string,
  callback: (results: ElectionResults) => void
): (() => void) => {
  const electionRef = doc(db, ELECTIONS_COLLECTION, electionId);

  return onSnapshot(electionRef, async (snapshot) => {
    if (snapshot.exists()) {
      const results = await calculateElectionResults(electionId);
      callback(results);
    }
  });
};

// ====================
// STATUS MANAGEMENT
// ====================

export const activateElection = async (electionId: string): Promise<void> => {
  await updateElection(electionId, { status: 'active' });
};

export const completeElection = async (electionId: string): Promise<void> => {
  await updateElection(electionId, { status: 'completed' });
};

export const cancelElection = async (electionId: string): Promise<void> => {
  await updateElection(electionId, { status: 'cancelled' });
};
