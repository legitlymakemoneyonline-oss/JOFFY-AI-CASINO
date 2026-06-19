
import React, { useState } from 'react';

interface VaultProps {
  balance: number;
  vaultBalance: number;
  borrowedAmount: number;
  onAction: (type: 'borrow' | 'repay', amount: number) => void;
}

export const Vault: React.FC<VaultProps> = ({ balance, vaultBalance, borrowedAmount, onAction }) => {
  const [amount, setAmount] = useState(10);
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'card'>('ledger');

  return (
    <div className="p-4 space-y-6">
      {/* Sub-navigation */}
      <div className="flex gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
        <button 
          onClick={() => setActiveSubTab('ledger')}
          className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeSubTab === 'ledger' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Savings Ledger
        </button>
        <button 
          onClick={() => setActiveSubTab('card')}
          className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeSubTab === 'card' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
        >
          Prepaid Card
        </button>
      </div>

      {activeSubTab === 'ledger' ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-gradient-to-br from-blue-900/40 to-indigo-900/40 border border-blue-500/30 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 text-blue-400 opacity-10 text-7xl">
               <i className="fa-solid fa-building-columns"></i>
            </div>
            <h3 className="text-blue-300 font-bold uppercase tracking-widest text-xs mb-2">Loss Recovery Vault</h3>
            <div className="text-5xl font-black text-white drop-shadow-lg mb-4">
              ${vaultBalance.toFixed(2)}
            </div>
            <div className="flex justify-center gap-4 text-xs font-bold text-blue-200/60 uppercase tracking-tighter">
               <span>Borrowed: ${borrowedAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-2xl p-4 flex gap-3 items-center text-xs text-yellow-200/80 leading-relaxed shadow-inner">
            <i className="fa-solid fa-shield-halved text-yellow-500 text-lg"></i>
            <p><strong>God Mode Protocol:</strong> 100% of game losses are automatically routed to your savings ledger. Contributor empowerment means you can always borrow from your past to fund your future.</p>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Transaction Amount</label>
              <input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(Math.max(1, parseInt(e.target.value) || 0))}
                className="bg-gray-950 border border-white/10 rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xl font-black text-white shadow-inner"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button 
                onClick={() => onAction('borrow', amount)}
                disabled={amount > vaultBalance}
                className="w-full bg-gradient-to-b from-blue-500 to-indigo-700 hover:from-blue-400 hover:to-indigo-600 disabled:opacity-20 py-4 rounded-xl font-black text-white text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-cloud-arrow-down"></i> Borrow
              </button>
              <button 
                onClick={() => onAction('repay', amount)}
                disabled={amount > balance || borrowedAmount <= 0}
                className="w-full bg-gradient-to-b from-emerald-500 to-teal-700 hover:from-emerald-400 hover:to-teal-600 disabled:opacity-20 py-4 rounded-xl font-black text-white text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-cloud-arrow-up"></i> Repay
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-400">
           {/* Cinematic Card Preview */}
           <div className="aspect-[1.586/1] w-full bg-gradient-to-br from-indigo-600 via-purple-700 to-black rounded-2xl p-6 shadow-2xl border border-white/20 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
             <div className="flex justify-between items-start mb-12">
               <div className="text-indigo-200 text-xs font-black italic tracking-widest">JOFFY EXECUTIVE</div>
               <i className="fa-solid fa-microchip text-yellow-500 text-3xl"></i>
             </div>
             <div className="text-white text-xl font-black tracking-[0.2em] mb-4">
               4455 • • • • • • • • 9012
             </div>
             <div className="flex justify-between items-end">
                <div>
                   <div className="text-[8px] text-white/40 uppercase mb-1">Card Holder</div>
                   <div className="text-white text-xs font-bold uppercase tracking-widest">GOD MODE CONTRIBUTOR</div>
                </div>
                <div className="bg-yellow-500 h-8 w-12 rounded shadow-inner"></div>
             </div>
           </div>

           <div className="bg-gray-950 border border-white/5 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-black text-indigo-300 uppercase tracking-widest flex items-center gap-2">
                <i className="fa-solid fa-credit-card"></i> Card Management
              </h4>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-[10px] font-bold text-gray-500 uppercase">Linked Ledger:</span>
                <span className="text-[10px] font-black text-white uppercase tracking-widest">SAVINGS_VAULT_01</span>
              </div>
              <button 
                disabled
                className="w-full py-4 rounded-xl bg-gray-800 text-gray-500 font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 cursor-not-allowed border border-white/5 shadow-inner"
              >
                <i className="fa-solid fa-lock"></i> Push-to-Card Enabled (Mainnet)
              </button>
              <p className="text-[9px] text-gray-600 text-center uppercase font-bold tracking-tight">
                Withdrawals via prepaid cards are audited transparently on the cinematic ledger.
              </p>
           </div>
        </div>
      )}
    </div>
  );
};
