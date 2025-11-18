// Party member (can be multiple members per party)
export interface PartyMember {
  id: string;
  name: string;
  role: string; // e.g., "President", "Vice President", "Secretary"
  photoURL: string;
  biography?: string;
  class?: string;
  studentId: string; // Student ID for verification
  addedAt: Date;
}

// Party in the election
export interface Party {
  id: string;
  name: string;
  slogan: string;
  logoURL?: string;
  color?: string; // Party color theme
  manifesto?: string;
  members: PartyMember[];
  voteCount: number; // Total votes for this party
  createdAt: Date;
}

// Individual candidate (for position-based elections)
export interface Candidate {
  id: string;
  name: string;
  position: string;
  photoURL: string;
  biography?: string;
  manifesto?: string;
  class?: string;
  partyId?: string; // Link to party if party-based
  partyName?: string;
  voteCount: number;
  createdAt: Date;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  schoolId: string;
  electionType: 'party-based' | 'position-based'; // New: Type of election
  parties?: Party[]; // For party-based elections
  positions: string[]; // For position-based elections
  startDate: Date;
  endDate: Date;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  candidates: Candidate[]; // For position-based elections
  totalVotes: number;
  totalEligibleVoters: number;
  eligibleVoters: string[]; // student IDs who can vote
  votedVoters: string[]; // student IDs who have voted
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  allowRevote?: boolean; // Allow voters to change their vote
  requireVerification?: boolean; // Require admin verification of votes
  resultsVisible?: boolean; // Show live results to students
}

export interface Vote {
  id: string;
  electionId: string;
  candidateId?: string; // For position-based
  partyId?: string; // For party-based
  voterId: string; // student ID
  voterName: string;
  voterStudentId: string; // Student ID number for verification
  position?: string; // Position being voted for (position-based)
  timestamp: Date;
  schoolId: string;
  verified: boolean; // Verification status
  ipAddress?: string; // For fraud detection
}

export interface VoteRecord {
  electionId: string;
  candidateId: string;
  position: string;
  timestamp: Date;
}

export interface ElectionResults {
  electionId: string;
  electionTitle: string;
  totalVotes: number;
  totalVoters: number;
  turnoutPercentage: number;
  resultsByPosition: {
    [position: string]: {
      candidates: Array<{
        id: string;
        name: string;
        voteCount: number;
        percentage: number;
        photoURL: string;
      }>;
      winner?: {
        id: string;
        name: string;
        voteCount: number;
        percentage: number;
        photoURL: string;
      };
    };
  };
  updatedAt: Date;
}

export interface CreateElectionDTO {
  title: string;
  description: string;
  electionType: 'party-based' | 'position-based';
  positions: string[];
  startDate: Date;
  endDate: Date;
  eligibleVoters: string[];
  allowRevote?: boolean;
  requireVerification?: boolean;
  resultsVisible?: boolean;
}

export interface CreateCandidateDTO {
  name: string;
  position: string;
  biography?: string;
  manifesto?: string;
  class?: string;
  partyId?: string; // Link to party if applicable
  photo: File;
}

export interface CreatePartyDTO {
  name: string;
  slogan: string;
  manifesto?: string;
  color?: string;
  logo?: File;
}

export interface CreatePartyMemberDTO {
  name: string;
  role: string;
  biography?: string;
  class?: string;
  studentId: string;
  photo: File;
}
