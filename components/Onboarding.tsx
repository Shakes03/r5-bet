
import React, { useState } from 'react';

interface OnboardingProps {
  onRegister: (name: string, phone: string) => void;
  isLoading?: boolean;
}

const Onboarding: React.FC<OnboardingProps> = ({ onRegister, isLoading = false }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && phone && !isLoading) {
      onRegister(name, phone);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] animate-in fade-in duration-1000">
      <div className="w-20 h-20 bg-indigo-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 mb-10 rotate-12 relative">
        <span className="text-4xl font-black text-white">R5</span>
        {isLoading && (
          <div className="absolute inset-0 border-4 border-white/30 border-t-white rounded-3xl animate-spin" />
        )}
      </div>
      
      <div className="text-center mb-12">
        <h2 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">Join Rumble</h2>
        <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">The Social Betting Cloud</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Display Name</label>
          <input 
            type="text" 
            placeholder="John Doe" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white outline-none focus:border-indigo-500/50 transition-all shadow-inner disabled:opacity-50"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Mobile (Discovery)</label>
          <input 
            type="tel" 
            placeholder="+27..." 
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isLoading}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-white outline-none focus:border-indigo-500/50 transition-all shadow-inner disabled:opacity-50"
            required
          />
        </div>

        <button
          type="submit"
          disabled={!name || !phone || isLoading}
          className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-indigo-900/40 disabled:opacity-50 disabled:grayscale active:scale-[0.98] transition-all text-sm uppercase tracking-[0.2em] mt-8 flex items-center justify-center gap-2"
        >
          {isLoading ? 'Creating Account...' : 'Secure Register'}
        </button>
      </form>
      
      <p className="mt-12 text-[9px] font-black text-slate-600 uppercase tracking-widest text-center max-w-[200px] leading-relaxed">
        Production apps use SMS OTP verification. Your data is currently stored on device but architected for cloud sync.
      </p>
    </div>
  );
};

export default Onboarding;
