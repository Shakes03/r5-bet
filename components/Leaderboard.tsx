
import React from 'react';
import { User } from '../types';

interface LeaderboardProps {
  users: User[];
  isPersonalView?: boolean;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ users, isPersonalView = false }) => {
  const sortedUsers = [...users].sort((a, b) => (b.wins || 0) - (a.wins || 0));

  return (
    <div className="space-y-5">
      {sortedUsers.length <= 1 && isPersonalView && (
        <div className="bg-slate-900/40 border border-dashed border-slate-800 p-10 rounded-[2.5rem] text-center">
          <p className="text-xs text-slate-500 font-black uppercase tracking-widest mb-2">Socially Solitary</p>
          <p className="text-[10px] text-slate-600 leading-relaxed uppercase tracking-tighter">Add friends while creating a bet to see how you rank against them.</p>
        </div>
      )}
      
      {sortedUsers.map((user, index) => (
        <div 
          key={user.id} 
          className={`bg-slate-900 p-6 rounded-[2.5rem] flex items-center gap-5 border transition-all ${
            user.id === 'me' ? 'border-indigo-500/40 bg-indigo-500/5' : 
            index === 0 ? 'border-amber-500/20 shadow-lg shadow-amber-950/5' : 'border-slate-800'
          }`}
        >
          <div className="w-8 flex justify-center text-xl font-black italic">
            {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : <span className="text-slate-800 font-black">#{index + 1}</span>}
          </div>
          <div className="relative">
            <img 
              src={user.avatar} 
              className={`w-14 h-14 rounded-full border-2 ${index === 0 ? 'border-amber-500' : 'border-slate-800'}`} 
              alt={user.name} 
            />
            {user.id === 'me' && (
              <div className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[7px] font-black px-2 py-1 rounded-full border border-slate-900 uppercase">You</div>
            )}
          </div>
          <div className="flex-1 truncate">
            <h3 className="font-black text-white text-lg tracking-tight truncate">{user.name}</h3>
            <p className={`text-[9px] font-black uppercase tracking-widest ${index === 0 ? 'text-amber-500' : 'text-slate-500'}`}>
              {index === 0 ? 'Top Dog' : `R5 Challenger`}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className={`text-2xl font-black ${index === 0 ? 'text-amber-400' : 'text-indigo-400'}`}>
              {user.wins || 0}
            </div>
            <div className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em]">Won</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Leaderboard;
