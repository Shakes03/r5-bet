
import React, { useState, useEffect, useMemo } from 'react';
import { User, Bet, AppState } from './types';
import BetCard from './components/BetCard';
import BetForm from './components/BetForm';
import Leaderboard from './components/Leaderboard';
import Onboarding from './components/Onboarding';
import { db } from './services/dbService';
import { 
  TrophyIcon, 
  PlusCircleIcon, 
  ClockIcon, 
  ChevronLeftIcon,
  UserGroupIcon
} from './components/Icons';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({ currentUser: null, users: [], bets: [] });
  const [view, setView] = useState<'dashboard' | 'create' | 'friends' | 'settings'>('dashboard');
  const [isSyncing, setIsSyncing] = useState(false);
  const [preSelectedOpponentId, setPreSelectedOpponentId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = db.subscribeToState((state) => {
      setAppState(state);
    });
    return unsubscribe;
  }, []);

  const handleRegister = async (name: string, phone: string) => {
    setIsSyncing(true);
    await db.registerUser(name, phone);
    setIsSyncing(false);
  };

  const handleAddFriend = async (name: string, phone: string) => {
    setIsSyncing(true);
    const friend = await db.addFriend(name, phone);
    setIsSyncing(false);
    return friend;
  };

  const handleCreateBet = async (description: string, opponentId: string) => {
    if (!appState.currentUser) return;
    setIsSyncing(true);
    await db.createBet(description, appState.currentUser.id, opponentId);
    setIsSyncing(false);
    setView('dashboard');
    setPreSelectedOpponentId(null);
  };

  const handleUpdateBet = async (betId: string, updates: Partial<Bet>) => {
    setIsSyncing(true);
    await db.updateBet(betId, updates);
    setIsSyncing(false);
  };

  const perPersonDebts = useMemo(() => {
    const { currentUser, users, bets } = appState;
    if (!currentUser) return [];
    
    const debts: Record<string, number> = {};
    bets.filter(b => b.status === 'completed').forEach(bet => {
      const winnerId = bet.winnerId!;
      const loserId = bet.winnerId === bet.creatorId ? bet.opponentId : bet.creatorId;

      if (winnerId === currentUser.id) {
        debts[loserId] = (debts[loserId] || 0) + 5;
      } else if (loserId === currentUser.id) {
        debts[winnerId] = (debts[winnerId] || 0) - 5;
      }
    });

    return Object.entries(debts)
      .map(([userId, amount]) => ({
        user: users.find(u => u.id === userId),
        amount
      }))
      .filter(d => d.user && d.amount !== 0);
  }, [appState]);

  if (!appState.currentUser) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-slate-950 px-6 pt-14 overflow-x-hidden">
        <Onboarding onRegister={handleRegister} isLoading={isSyncing} />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-md mx-auto bg-slate-950 px-6 pt-14 overflow-x-hidden selection:bg-indigo-500/30 pb-32">
      {/* View Switcher */}
      {view === 'create' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 pb-20">
          <div className="flex items-center mb-8">
            <button onClick={() => setView('dashboard')} className="p-3 -ml-3 rounded-full hover:bg-slate-900 transition-colors">
              <ChevronLeftIcon className="text-slate-100" />
            </button>
            <h1 className="text-2xl font-black ml-2 text-white uppercase tracking-wider">New Challenge</h1>
          </div>
          <BetForm 
            currentUser={appState.currentUser!} 
            users={appState.users} 
            onSubmit={handleCreateBet}
            onAddContact={handleAddFriend}
            initialOpponentId={preSelectedOpponentId || undefined}
          />
        </div>
      )}

      {view === 'friends' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 pb-20">
          <h1 className="text-2xl font-black mb-8 text-white uppercase tracking-wider">Friend Ledger</h1>
          <Leaderboard users={[appState.currentUser!, ...appState.users]} isPersonalView />
        </div>
      )}

      {view === 'settings' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 pb-20">
           <div className="flex items-center mb-8">
            <button onClick={() => setView('dashboard')} className="p-3 -ml-3 rounded-full hover:bg-slate-900 transition-colors">
              <ChevronLeftIcon className="text-slate-100" />
            </button>
            <h1 className="text-2xl font-black ml-2 text-white uppercase tracking-wider">Settings</h1>
          </div>
           <div className="bg-slate-900 rounded-[2.5rem] p-10 border border-slate-800 text-center mb-6">
              <div className="relative w-24 h-24 mx-auto mb-6">
                <img src={appState.currentUser?.avatar} className="w-full h-full rounded-full border-4 border-indigo-500/20 shadow-2xl" alt="me" />
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-emerald-500 border-4 border-slate-900 rounded-full" />
              </div>
              <h2 className="text-2xl font-black text-white mb-1">{appState.currentUser?.name}</h2>
              <p className="text-slate-500 font-bold mb-10 text-sm">{appState.currentUser?.phone}</p>
              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <p className="text-2xl font-black text-indigo-400">{appState.currentUser?.wins || 0}</p>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Wins</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                  <p className={`text-2xl font-black ${appState.currentUser!.balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    R{Math.abs(appState.currentUser!.balance)}
                  </p>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Balance</p>
                </div>
              </div>
              <button 
                onClick={() => db.clearAll()}
                className="w-full text-rose-400 font-black text-[10px] uppercase tracking-[0.2em] py-4 bg-rose-400/5 rounded-2xl border border-rose-400/10 hover:bg-rose-400/10 transition-colors"
              >
                Sign Out & Reset
              </button>
           </div>
           <p className="text-center text-[10px] text-slate-700 font-black uppercase tracking-widest">Deploy: r5-rumble-v1.firebaseapp.com</p>
        </div>
      )}

      {view === 'dashboard' && (
        <div className="animate-in fade-in duration-500 pb-28">
          <header className="flex justify-between items-start mb-12">
            <div>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2 flex items-center gap-2">
                Real-time Standing {isSyncing && <span className="w-1 h-1 bg-indigo-500 rounded-full animate-ping" />}
              </p>
              <h1 className={`text-5xl font-black tracking-tighter ${appState.currentUser!.balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                R {Math.abs(appState.currentUser!.balance).toFixed(0)}
                <span className="text-xl ml-2 opacity-60 font-medium">{appState.currentUser!.balance >= 0 ? 'Profit' : 'Debt'}</span>
              </h1>
            </div>
            <button onClick={() => setView('settings')} className="flex flex-col items-end gap-2 group active:scale-95 transition-transform">
              <img src={appState.currentUser!.avatar} className="w-12 h-12 rounded-full border-2 border-slate-800 group-hover:border-indigo-500 transition-colors" alt="me" />
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{appState.currentUser!.name}</span>
            </button>
          </header>

          {perPersonDebts.length > 0 && (
            <section className="mb-12 bg-slate-900/40 rounded-[2.5rem] p-7 border border-slate-800/40">
              <div className="flex items-center justify-between mb-6 px-1">
                 <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Quick Settle</h2>
                 <button onClick={() => setView('friends')} className="text-[9px] font-black text-indigo-400 uppercase tracking-widest underline decoration-2 underline-offset-4">Full Ledger</button>
              </div>
              <div className="space-y-5">
                {perPersonDebts.slice(0, 3).map(({ user, amount }) => (
                  <div key={user!.id} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <img src={user!.avatar} className="w-9 h-9 rounded-full border border-slate-800" alt={user!.name} />
                      <div>
                        <p className="text-sm font-bold text-slate-300 leading-none mb-1">{user!.name}</p>
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-tighter">
                          {amount < 0 ? 'Owed to them' : 'Owed to you'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-black px-4 py-2 rounded-2xl ${amount < 0 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/5' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/5'}`}>
                        {amount < 0 ? `- R${Math.abs(amount)}` : `+ R${amount}`}
                      </span>
                      <button 
                        onClick={() => { setPreSelectedOpponentId(user!.id); setView('create'); }}
                        className="bg-indigo-500/10 text-indigo-400 p-2.5 rounded-xl hover:bg-indigo-500/20 transition-all border border-indigo-500/5 shadow-sm"
                      >
                        <PlusCircleIcon size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mb-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <ClockIcon className="text-indigo-400" size={16} />
                </div>
                <h2 className="text-sm font-black text-white uppercase tracking-widest">Active Rumbles</h2>
              </div>
              {appState.bets.filter(b => b.status !== 'completed' && b.status !== 'cancelled').length > 0 && (
                <span className="text-[10px] font-black text-slate-600 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg uppercase tracking-widest">Live Syncing</span>
              )}
            </div>
            
            {appState.bets.filter(b => b.status !== 'completed' && b.status !== 'cancelled').length === 0 ? (
              <div 
                className="bg-slate-900/40 border-2 border-dashed border-slate-800/60 rounded-[3rem] p-14 text-center group cursor-pointer hover:border-indigo-500/20 transition-all" 
                onClick={() => setView('create')}
              >
                <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <PlusCircleIcon size={32} className="text-slate-700 group-hover:text-indigo-400 transition-colors" />
                </div>
                <p className="text-slate-500 font-black uppercase tracking-widest text-[10px] mb-2">Clean Slate</p>
                <p className="text-xs text-slate-700 font-medium">Start a new bet to see it here.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {appState.bets.filter(b => b.status !== 'completed' && b.status !== 'cancelled').map(bet => (
                  <BetCard 
                    key={bet.id} 
                    bet={bet} 
                    currentUser={appState.currentUser!} 
                    users={appState.users}
                    onUpdate={handleUpdateBet}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Persistent Nav */}
      <nav className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto bg-slate-900/90 backdrop-blur-3xl border-t border-slate-800/40 px-8 py-5 flex justify-between items-center z-50 safe-bottom shadow-[0_-15px_50px_rgba(0,0,0,0.6)]">
        <button 
          onClick={() => setView('dashboard')}
          className={`flex-1 flex flex-col items-center gap-1.5 transition-all ${view === 'dashboard' ? 'text-indigo-400' : 'text-slate-500 opacity-50'}`}
        >
          <ClockIcon size={24} />
          <span className="text-[8px] font-black uppercase tracking-[0.2em]">Live</span>
        </button>
        
        <button 
          onClick={() => setView('create')}
          className={`flex-1 flex flex-col items-center gap-1.5 transition-all ${view === 'create' ? 'text-indigo-400' : 'text-slate-500 opacity-50'}`}
        >
          <div className={`p-2.5 rounded-xl transition-all ${view === 'create' ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-800'}`}>
            <PlusCircleIcon size={24} />
          </div>
          <span className="text-[8px] font-black uppercase tracking-[0.2em]">Rumble</span>
        </button>

        <button 
          onClick={() => setView('friends')}
          className={`flex-1 flex flex-col items-center gap-1.5 transition-all ${view === 'friends' ? 'text-indigo-400' : 'text-slate-500 opacity-50'}`}
        >
          <TrophyIcon size={24} />
          <span className="text-[8px] font-black uppercase tracking-[0.2em]">Rank</span>
        </button>
        
        <button 
          onClick={() => setView('settings')}
          className={`flex-1 flex flex-col items-center gap-1.5 transition-all ${view === 'settings' ? 'text-indigo-400' : 'text-slate-500 opacity-50'}`}
        >
          <UserGroupIcon size={24} />
          <span className="text-[8px] font-black uppercase tracking-[0.2em]">Cloud</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
