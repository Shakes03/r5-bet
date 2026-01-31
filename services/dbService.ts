
import { User, Bet, AppState } from '../types';

/**
 * PRODUCTION NOTE:
 * To switch to real Firebase, uncomment these imports and the 'CLOUD' section below.
 * import { initializeApp } from "firebase/app";
 * import { getFirestore, collection, addDoc, onSnapshot, query, where } from "firebase/firestore";
 */

const DB_KEY = 'r5_rumble_prod_v1';

// MOCK CLOUD SIMULATOR
const getRawData = (): AppState => {
  const saved = localStorage.getItem(DB_KEY);
  return saved ? JSON.parse(saved) : { currentUser: null, users: [], bets: [] };
};

const saveRawData = (data: AppState) => {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
  // CRITICAL: Manually dispatch storage event so the current tab's listener triggers.
  // The 'storage' event natively only fires in OTHER tabs.
  window.dispatchEvent(new Event('storage'));
};

export const db = {
  /**
   * Listens for changes. 
   */
  subscribeToState: (callback: (state: AppState) => void) => {
    const handleUpdate = () => callback(getRawData());
    window.addEventListener('storage', handleUpdate);
    // Initial load
    callback(getRawData());
    return () => window.removeEventListener('storage', handleUpdate);
  },

  registerUser: async (name: string, phone: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 800)); // Simulate Cloud Latency
    
    const user: User = {
      id: `u_${Math.random().toString(36).substr(2, 9)}`,
      name,
      phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      balance: 0,
      wins: 0
    };
    
    const data = getRawData();
    data.currentUser = user;
    saveRawData(data);
    return user;
  },

  addFriend: async (name: string, phone: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 600));
    const friend: User = {
      id: `f_${Math.random().toString(36).substr(2, 9)}`,
      name,
      phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      balance: 0,
      wins: 0
    };
    const data = getRawData();
    data.users.push(friend);
    saveRawData(data);
    return friend;
  },

  createBet: async (description: string, creatorId: string, opponentId: string): Promise<Bet> => {
    await new Promise(r => setTimeout(r, 400));
    const newBet: Bet = {
      id: `bet_${Math.random().toString(36).substr(2, 9)}`,
      description,
      creatorId,
      opponentId,
      status: 'active',
      createdAt: Date.now(),
      amount: 5,
    };
    const data = getRawData();
    data.bets.unshift(newBet);
    saveRawData(data);
    return newBet;
  },

  updateBet: async (betId: string, updates: Partial<Bet>): Promise<void> => {
    await new Promise(r => setTimeout(r, 300));
    const data = getRawData();
    const betIndex = data.bets.findIndex(b => b.id === betId);
    if (betIndex === -1) return;

    const oldBet = data.bets[betIndex];
    const newBet = { ...oldBet, ...updates };
    data.bets[betIndex] = newBet;

    // Handle Balance Ledger
    if (newBet.status === 'completed' && newBet.winnerId && oldBet.status !== 'completed') {
      const winnerId = newBet.winnerId;
      const loserId = winnerId === newBet.creatorId ? newBet.opponentId : newBet.creatorId;

      if (data.currentUser) {
        if (data.currentUser.id === winnerId) {
          data.currentUser.balance += 5;
          data.currentUser.wins = (data.currentUser.wins || 0) + 1;
        } else if (data.currentUser.id === loserId) {
          data.currentUser.balance -= 5;
        }
      }

      const friendIndex = data.users.findIndex(u => u.id === (data.currentUser?.id === winnerId ? loserId : winnerId));
      if (friendIndex !== -1) {
        if (data.users[friendIndex].id === winnerId) {
          data.users[friendIndex].balance += 5;
          data.users[friendIndex].wins = (data.users[friendIndex].wins || 0) + 1;
        } else {
          data.users[friendIndex].balance -= 5;
        }
      }
    }
    
    saveRawData(data);
  },

  clearAll: () => {
    localStorage.removeItem(DB_KEY);
    window.location.reload();
  }
};
