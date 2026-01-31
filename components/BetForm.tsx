
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { PlusCircleIcon } from './Icons';

interface BetFormProps {
  currentUser: User;
  users: User[];
  onSubmit: (description: string, opponentId: string) => void;
  onAddContact: (name: string, phone: string) => Promise<User>;
  initialOpponentId?: string;
}

const BetForm: React.FC<BetFormProps> = ({ currentUser, users, onSubmit, onAddContact, initialOpponentId }) => {
  const [description, setDescription] = useState('');
  const [opponentId, setOpponentId] = useState(initialOpponentId || '');
  const [searchPhone, setSearchPhone] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  useEffect(() => {
    if (initialOpponentId) {
      setOpponentId(initialOpponentId);
    }
  }, [initialOpponentId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description && opponentId) {
      onSubmit(description, opponentId);
    }
  };

  const handleAddNewContact = async () => {
    if (newContactName && searchPhone && !isSubmittingContact) {
      setIsSubmittingContact(true);
      try {
        const newUser = await onAddContact(newContactName, searchPhone);
        setOpponentId(newUser.id);
        setIsAddingNew(false);
        setSearchPhone('');
        setNewContactName('');
      } finally {
        setIsSubmittingContact(false);
      }
    }
  };

  const otherUsers = users.filter(u => u.id !== currentUser.id);
  const filteredUsers = searchPhone 
    ? otherUsers.filter(u => u.phone?.includes(searchPhone) || u.name.toLowerCase().includes(searchPhone.toLowerCase()))
    : otherUsers;

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      <div className="space-y-4">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-1">Choose Opponent</label>
        
        <div className="flex gap-2 mb-4">
          <input 
            type="text" 
            placeholder="Search by name or contact..."
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-sm focus:border-indigo-500/50 outline-none text-white transition-all shadow-inner"
          />
        </div>

        <div className="flex gap-4 overflow-x-auto pb-6 -mx-2 px-2 scrollbar-hide snap-x">
          {filteredUsers.map(user => (
            <button
              key={user.id}
              type="button"
              onClick={() => setOpponentId(user.id)}
              className={`shrink-0 snap-start flex flex-col items-center gap-3 p-6 rounded-[2.5rem] border-2 transition-all w-36 ${
                opponentId === user.id ? 'border-indigo-500 bg-indigo-500/10 scale-105 shadow-lg shadow-indigo-500/5' : 'border-slate-900 bg-slate-900/40 opacity-70'
              }`}
            >
              <img src={user.avatar} className="w-16 h-16 rounded-full border-2 border-slate-800" alt={user.name} />
              <span className={`text-xs font-black uppercase tracking-widest truncate w-full text-center ${opponentId === user.id ? 'text-indigo-400' : 'text-slate-500'}`}>{user.name}</span>
            </button>
          ))}
          
          <button
            type="button"
            onClick={() => setIsAddingNew(true)}
            className="shrink-0 snap-start flex flex-col items-center justify-center gap-3 p-6 rounded-[2.5rem] border-2 border-dashed border-slate-800 bg-slate-900/20 w-36 hover:border-indigo-500/30 transition-colors"
          >
            <div className="w-16 h-16 rounded-full flex items-center justify-center bg-slate-800/50 text-slate-600">
              <PlusCircleIcon size={32} />
            </div>
            <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest">New Player</span>
          </button>
        </div>
      </div>

      {isAddingNew && (
        <div className="bg-slate-900 p-7 rounded-[2.5rem] border border-indigo-500/20 space-y-4 animate-in slide-in-from-top-4">
          <h3 className="text-sm font-black text-white uppercase tracking-widest">Quick Add</h3>
          <input 
            type="text" 
            placeholder="Name" 
            value={newContactName}
            onChange={(e) => setNewContactName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-5 py-3.5 text-white outline-none focus:border-indigo-500/50 transition-all"
            disabled={isSubmittingContact}
          />
          <input 
            type="text" 
            placeholder="Phone or Username" 
            value={searchPhone}
            onChange={(e) => setSearchPhone(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-5 py-3.5 text-white outline-none focus:border-indigo-500/50 transition-all"
            disabled={isSubmittingContact}
          />
          <div className="flex gap-3 pt-3">
            <button 
              type="button"
              onClick={handleAddNewContact}
              disabled={isSubmittingContact}
              className="flex-2 bg-indigo-500 text-white font-black py-3.5 px-6 rounded-2xl uppercase text-[10px] tracking-widest active:scale-95 transition-all grow disabled:opacity-50"
            >
              {isSubmittingContact ? 'Saving...' : 'Add Player'}
            </button>
            <button 
              type="button"
              onClick={() => setIsAddingNew(false)}
              disabled={isSubmittingContact}
              className="px-6 bg-slate-800 text-slate-400 font-black py-3.5 rounded-2xl uppercase text-[10px] tracking-widest transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] px-1">Challenge Terms</label>
        <div className="relative group">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Can do 50 pushups in a row..."
            className="w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-9 text-xl font-medium focus:border-indigo-500/50 outline-none min-h-[200px] resize-none transition-all text-white placeholder:text-slate-700 shadow-inner group-hover:border-slate-700"
          />
          <div className="absolute top-6 right-8 text-[10px] font-black text-slate-600 bg-slate-950 px-3 py-1 rounded-full uppercase tracking-widest border border-slate-800">R5 Fixed</div>
        </div>
      </div>

      <div className="pt-8">
        <button
          type="submit"
          disabled={!description || !opponentId}
          className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-black py-6 rounded-[2.5rem] shadow-2xl shadow-indigo-900/40 disabled:opacity-5 disabled:grayscale active:scale-[0.98] transition-all flex items-center justify-center gap-3 text-lg uppercase tracking-[0.25em]"
        >
          Lock Challenge
        </button>
        <p className="text-center text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mt-8 opacity-60">
          Winning adjusts your ledger balance by R5.
        </p>
      </div>
    </form>
  );
};

export default BetForm;
