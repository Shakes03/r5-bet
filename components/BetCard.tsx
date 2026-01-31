
import React, { useState } from 'react';
import { Bet, User } from '../types';
import { CheckCircleIcon, XCircleIcon, SparklesIcon } from './Icons';
import { generateTrashTalk } from '../services/geminiService';

interface BetCardProps {
  bet: Bet;
  currentUser: User;
  users: User[];
  onUpdate: (betId: string, updates: Partial<Bet>) => void;
}

const BetCard: React.FC<BetCardProps> = ({ bet, currentUser, users, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  
  const opponent = users.find(u => u.id === (bet.creatorId === 'me' ? bet.opponentId : bet.creatorId));
  const isAwaitingConfirmation = bet.status === 'awaiting_confirmation';
  const isMeProposer = bet.proposerId === 'me';

  const handleClaim = (winnerId: string) => {
    onUpdate(bet.id, {
      status: 'awaiting_confirmation',
      proposerId: 'me',
      claimedWinnerId: winnerId
    });
  };

  const handleConfirm = async () => {
    setLoading(true);
    const winnerId = bet.claimedWinnerId;
    const winner = winnerId === 'me' ? currentUser : users.find(u => u.id === winnerId);
    const loser = winnerId === 'me' ? opponent : currentUser;
    
    if (winner && loser) {
      const talk = await generateTrashTalk(winner.name, loser.name, bet.description);
      setAiMessage(talk);
    }

    setTimeout(() => {
      onUpdate(bet.id, {
        status: 'completed',
        winnerId: bet.claimedWinnerId
      });
      setLoading(false);
    }, 1500);
  };

  const handleReject = () => {
    onUpdate(bet.id, {
      status: 'active',
      proposerId: undefined,
      claimedWinnerId: undefined
    });
  };

  return (
    <div className="bg-slate-900 rounded-[2.5rem] p-6 border border-slate-800/60 transition-all hover:border-slate-700/60">
      <div className="flex items-center gap-3 mb-6">
        <div className="relative">
          <img src={opponent?.avatar} alt={opponent?.name} className="w-12 h-12 rounded-full border-2 border-slate-800 p-0.5 bg-slate-950" />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-slate-800 rounded-full flex items-center justify-center border-2 border-slate-900">
            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Vs {opponent?.name || 'Friend'}</h3>
          <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">R5 Rumble Live</p>
        </div>
        <div className="bg-slate-950 text-slate-500 text-[9px] font-black px-3 py-1.5 rounded-xl border border-slate-800 uppercase tracking-tighter">
          #{bet.id.slice(0, 4)}
        </div>
      </div>

      <p className="text-xl font-medium text-slate-100 mb-8 leading-snug tracking-tight">
        <span className="text-indigo-500 text-2xl leading-none">"</span>
        {bet.description}
        <span className="text-indigo-500 text-2xl leading-none">"</span>
      </p>

      {isAwaitingConfirmation ? (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
          {isMeProposer ? (
            <div className="bg-indigo-500/5 text-indigo-400 p-5 rounded-2xl border border-indigo-500/10 text-center">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4">Awaiting Verification</p>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                {opponent?.name} must confirm this outcome on their app.
              </p>
              {/* Simulation fallback for prototype testing */}
              <button 
                onClick={handleConfirm}
                disabled={loading}
                className="text-[10px] font-black text-slate-600 uppercase underline decoration-slate-800 underline-offset-4 hover:text-indigo-300 transition-colors"
              >
                {loading ? 'Processing...' : `(Simulate ${opponent?.name} Confirming)`}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-xs font-black text-slate-400 mb-5 uppercase tracking-widest text-center">
                {opponent?.name} says <span className={bet.claimedWinnerId === 'me' ? 'text-emerald-400 underline decoration-emerald-500/30 underline-offset-4' : 'text-rose-400 underline decoration-rose-500/30 underline-offset-4'}>{bet.claimedWinnerId === 'me' ? 'YOU WON' : 'YOU LOST'}</span>
              </p>
              <div className="flex gap-3">
                <button 
                  disabled={loading}
                  onClick={handleConfirm}
                  className="flex-2 bg-indigo-500 hover:bg-indigo-400 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-indigo-950/20 flex items-center justify-center gap-2 transition-all active:scale-95 grow"
                >
                  {loading ? <span className="animate-pulse">Locking...</span> : <><CheckCircleIcon size={20}/> Confirm</>}
                </button>
                <button 
                  disabled={loading}
                  onClick={handleReject}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-black py-4 px-5 rounded-2xl transition-all border border-slate-700 active:scale-95"
                >
                  <XCircleIcon size={20}/>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex gap-3">
          <button 
            onClick={() => handleClaim('me')}
            className="flex-1 bg-emerald-500/5 border border-emerald-500/10 text-emerald-500 font-black py-4 rounded-2xl hover:bg-emerald-500/10 transition-all active:scale-95 uppercase tracking-widest text-[10px]"
          >
            I Won
          </button>
          <button 
            onClick={() => handleClaim(opponent?.id || '')}
            className="flex-1 bg-rose-500/5 border border-rose-500/10 text-rose-500 font-black py-4 rounded-2xl hover:bg-rose-500/10 transition-all active:scale-95 uppercase tracking-widest text-[10px]"
          >
            I Lost
          </button>
        </div>
      )}

      {aiMessage && (
        <div className="mt-6 p-5 bg-indigo-500/5 border border-indigo-500/10 rounded-[2rem] flex gap-4 animate-in zoom-in-95 duration-700">
          <div className="w-10 h-10 bg-indigo-500/10 rounded-full flex items-center justify-center shrink-0">
            <SparklesIcon className="text-indigo-400" size={18} />
          </div>
          <p className="text-xs text-indigo-100 italic font-medium leading-relaxed self-center">"{aiMessage}"</p>
        </div>
      )}
    </div>
  );
};

export default BetCard;
