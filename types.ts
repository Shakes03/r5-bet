
export type BetStatus = 'active' | 'awaiting_confirmation' | 'completed' | 'cancelled';

export interface User {
  id: string;
  name: string;
  avatar: string;
  balance: number; // Cumulative net R5 wins/losses
  wins: number;    // Total number of bets won (for the score)
  phone?: string;  // Contact discovery
}

export interface Bet {
  id: string;
  description: string;
  creatorId: string;
  opponentId: string;
  status: BetStatus;
  proposerId?: string; // Who claimed the result
  claimedWinnerId?: string;
  winnerId?: string;
  createdAt: number;
  amount: number; // Always 5
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  bets: Bet[];
}
