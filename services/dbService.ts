
import { User, Bet, AppState } from '../types';

// PRODUCTION NOTE:
// To switch to real Firebase, uncomment these imports and the 'CLOUD' section below.
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, onSnapshot, query, where, doc, updateDoc, setDoc, getDocs } from "firebase/firestore";

// TODO: Replace with your actual Firebase configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const firestore = getFirestore(app);

export const db = {
  /**
   * Listens for changes.
   */
  subscribeToState: (callback: (state: AppState) => void) => {
    const betsRef = collection(firestore, "bets");
    const usersRef = collection(firestore, "users");

    const unsubscribeBets = onSnapshot(betsRef, (snapshot) => {
      const bets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Bet[];
      // Not the most efficient, but it works for this example
      db.getState().then(state => callback({ ...state, bets }));
    });

    const unsubscribeUsers = onSnapshot(usersRef, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as User[];
      db.getState().then(state => callback({ ...state, users }));
    });

    return () => {
      unsubscribeBets();
      unsubscribeUsers();
    };
  },

  getState: async (): Promise<AppState> => {
    const betsRef = collection(firestore, "bets");
    const usersRef = collection(firestore, "users");

    const [betsSnap, usersSnap] = await Promise.all([
      getDocs(betsRef),
      getDocs(usersRef)
    ]);

    const bets = betsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Bet[];
    const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as User[];

    // In a real app, you'd have a more robust way of managing the current user
    const currentUser = users[0] || null;

    return { bets, users, currentUser };
  },

  registerUser: async (name: string, phone: string): Promise<User> => {
    const newUserRef = doc(collection(firestore, "users"));
    const user: User = {
      id: newUserRef.id,
      name,
      phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      balance: 0,
      wins: 0
    };
    await setDoc(newUserRef, user);
    return user;
  },

  addFriend: async (name: string, phone: string): Promise<User> => {
    const newFriendRef = doc(collection(firestore, "users"));
    const friend: User = {
      id: newFriendRef.id,
      name,
      phone,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      balance: 0,
      wins: 0
    };
    await setDoc(newFriendRef, friend);
    return friend;
  },

  createBet: async (description: string, creatorId: string, opponentId: string): Promise<Bet> => {
    const newBetRef = doc(collection(firestore, "bets"));
    const newBet: Bet = {
      id: newBetRef.id,
      description,
      creatorId,
      opponentId,
      status: 'active',
      createdAt: Date.now(),
      amount: 5,
    };
    await setDoc(newBetRef, newBet);
    return newBet;
  },

  updateBet: async (betId: string, updates: Partial<Bet>): Promise<void> => {
    const betRef = doc(firestore, "bets", betId);
    await updateDoc(betRef, updates);
  },

  clearAll: async () => {
    // This is a dangerous operation in a real app.
    // For this example, we'll just log a warning.
    console.warn("Clearing the entire database is not supported in production.");
  }
};
