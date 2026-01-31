
import React from 'react';
import { User } from '../types';

interface ProfileSwitchProps {
  users: User[];
  onSelect: (user: User) => void;
}

const ProfileSwitch: React.FC<ProfileSwitchProps> = ({ users, onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] animate-in fade-in duration-1000">
      <div className="w-20 h-20 bg-indigo-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 mb-6 rotate-12">
        <span className="text-4xl font-black text-white">R5</span>
      </div>
      <h2 className="text-4xl font-black mb-2 text-white tracking-tighter uppercase">Rumble</h2>
      <p className="text-slate-500 mb-12 font-black uppercase tracking-[0.3em] text-[10px]">Pick your identity</p>
      
      <div className="grid grid-cols-2 gap-5 w-full">
        {users.map(user => (
          <button
            key={user.id}
            onClick={() => onSelect(user)}
            className="bg-slate-900 p-8 rounded-[3rem] border border-slate-800 shadow-xl flex flex-col items-center gap-4 active:scale-95 transition-all hover:border-indigo-500/50"
          >
            <div className="relative">
              <img src={user.avatar} className="w-20 h-20 rounded-full border-4 border-slate-800 bg-slate-950 p-1" alt={user.name} />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-slate-900" />
            </div>
            <span className="text-lg font-black text-white tracking-tight uppercase">{user.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProfileSwitch;
