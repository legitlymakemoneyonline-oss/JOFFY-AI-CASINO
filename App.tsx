
import React, { useState, useEffect } from 'react';
import { AppState, TabId, Transaction, GameType } from './types';
import { INITIAL_BALANCE, AUTO_REPAY_RATE, LOSS_TO_SAVINGS_RATE } from './constants';
import { Roulette } from './components/Roulette';
import { Blackjack } from './components/Blackjack';
import { Vault } from './components/Vault';
import { History } from './components/History';
import { AIAssistant } from './components/AIAssistant';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('joffy_casino_state');
    return saved ? JSON.parse(saved) : {
      balance: INITIAL_BALANCE,
      vaultBalance: 0,
      borrowedAmount: 0,
      history: [],
      totalWinnings: 0,
      totalLosses: 0
    };
  });

  const [activeTab, setActiveTab] = useState<TabId>('casino');
  const [currentGame, setCurrentGame] = useState<GameType>('roulette');

  useEffect(() => {
    localStorage.setItem('joffy_casino_state', JSON.stringify(state));
  }, [state]);

  const addTransaction = (tx: Partial<Transaction>) => {
    const fullTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      type: tx.type || 'win',
      amount: tx.amount || 0,
      description: tx.description || '',
      ...tx
    };
    
    setState(prev => ({
      ...prev,
      history: [fullTx, ...prev.history].slice(0, 50)
    }));
  };

  const processGameResult = async (betAmount: number, won: boolean | null, multiplier: number, game: GameType) => {
    if (won === true) {
      const netWin = (betAmount * multiplier) - betAmount;
      let finalBalanceChange = netWin;
      let autoRepayAmount = 0;

      // Auto-repayment logic
      if (state.borrowedAmount > 0) {
        autoRepayAmount = Math.min(netWin * AUTO_REPAY_RATE, state.borrowedAmount);
        finalBalanceChange -= autoRepayAmount;
      }

      setState(prev => ({
        ...prev,
        balance: prev.balance + finalBalanceChange,
        vaultBalance: prev.vaultBalance + autoRepayAmount,
        borrowedAmount: prev.borrowedAmount - autoRepayAmount,
        totalWinnings: prev.totalWinnings + netWin
      }));

      addTransaction({
        type: 'win',
        amount: netWin,
        gameType: game,
        description: `Won ${game} (${multiplier}x)`
      });

      if (autoRepayAmount > 0) {
        addTransaction({
          type: 'auto_repay',
          amount: autoRepayAmount,
          description: `Auto-repayment from winnings`
        });
      }
    } else if (won === false) {
      const lossToSavings = betAmount * LOSS_TO_SAVINGS_RATE;
      
      setState(prev => ({
        ...prev,
        balance: prev.balance - betAmount,
        vaultBalance: prev.vaultBalance + lossToSavings,
        totalLosses: prev.totalLosses + betAmount
      }));

      addTransaction({
        type: 'loss',
        amount: betAmount,
        gameType: game,
        description: `Lost ${game} - saved to vault`
      });
    } else {
      // Push - no balance change
      addTransaction({
        type: 'repay',
        amount: 0,
        description: `Push in ${game}`
      });
    }
  };

  const handleVaultAction = (type: 'borrow' | 'repay', amount: number) => {
    if (type === 'borrow') {
      if (amount > state.vaultBalance) return;
      setState(prev => ({
        ...prev,
        balance: prev.balance + amount,
        vaultBalance: prev.vaultBalance - amount,
        borrowedAmount: prev.borrowedAmount + amount
      }));
      addTransaction({ type: 'borrow', amount, description: 'Borrowed from vault' });
    } else {
      if (amount > state.balance) return;
      const actualRepay = Math.min(amount, state.borrowedAmount);
      setState(prev => ({
        ...prev,
        balance: prev.balance - actualRepay,
        vaultBalance: prev.vaultBalance + actualRepay,
        borrowedAmount: prev.borrowedAmount - actualRepay
      }));
      addTransaction({ type: 'repay', amount: actualRepay, description: 'Manual repayment to vault' });
    }
  };

  const resetData = () => {
    if (confirm("Clear all game data?")) {
      setState({
        balance: INITIAL_BALANCE,
        vaultBalance: 0,
        borrowedAmount: 0,
        history: [],
        totalWinnings: 0,
        totalLosses: 0
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-[500px] h-screen sm:h-[90vh] bg-gray-900 flex flex-col sm:rounded-[40px] shadow-2xl overflow-hidden border-0 sm:border-8 border-[#1a1a2e] relative">
        
        <div className="bg-gradient-to-r from-red-500/80 to-orange-500/80 px-4 py-2 text-[10px] font-black uppercase text-center tracking-[4px] shimmer-text">
          🚧 TESTNET MODE - DIGITAL CURRENCY 🚧
        </div>

        <header className="p-6 bg-gray-900 border-b border-white/5 flex justify-between items-center z-10">
          <div>
            <h1 className="text-xl font-black text-yellow-500 tracking-tighter flex items-center gap-2 uppercase">
               <i className="fa-solid fa-clover"></i> Joffy AI
            </h1>
            <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest opacity-80">
              <i className="fa-solid fa-check-circle"></i> Live Balance
            </p>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-2xl font-black text-white leading-none">
              ${state.balance.toFixed(2)}
            </div>
            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              Credits Available
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-900 to-black pb-20">
          {activeTab === 'casino' && (
            <div className="animate-in fade-in duration-500">
              <div className="p-4 flex gap-2">
                <button 
                  onClick={() => setCurrentGame('roulette')}
                  className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-all border-2 ${currentGame === 'roulette' ? 'bg-yellow-500 border-yellow-400 text-gray-900 shadow-lg scale-105' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`}
                >
                  ROULETTE
                </button>
                <button 
                  onClick={() => setCurrentGame('blackjack')}
                  className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-all border-2 ${currentGame === 'blackjack' ? 'bg-yellow-500 border-yellow-400 text-gray-900 shadow-lg scale-105' : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10'}`}
                >
                  BLACKJACK
                </button>
              </div>
              {currentGame === 'roulette' ? (
                <Roulette balance={state.balance} onSpin={(amt, won, mult) => processGameResult(amt, won, mult, 'roulette')} />
              ) : (
                <Blackjack balance={state.balance} onGameEnd={processGameResult} />
              )}
            </div>
          )}
          {activeTab === 'vault' && (
            <div className="animate-in slide-in-from-right duration-300">
              <Vault 
                balance={state.balance} 
                vaultBalance={state.vaultBalance} 
                borrowedAmount={state.borrowedAmount} 
                onAction={handleVaultAction} 
              />
            </div>
          )}
          {activeTab === 'history' && (
            <div className="animate-in slide-in-from-right duration-300">
              <History history={state.history} />
            </div>
          )}
          {activeTab === 'ai' && (
            <div className="animate-in slide-in-from-right duration-300 h-full">
              <AIAssistant />
            </div>
          )}
          {activeTab === 'settings' && (
            <div className="p-6 space-y-6 animate-in slide-in-from-right duration-300">
              <div className="bg-white/5 p-6 rounded-3xl border border-white/5 shadow-inner">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-chart-line text-yellow-500"></i> Lifetime Stats
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Winnings:</span>
                    <span className="text-green-500 font-bold">${state.totalWinnings.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Losses:</span>
                    <span className="text-red-500 font-bold">${state.totalLosses.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2 border-t border-white/5">
                    <span className="text-gray-400">Current Vault:</span>
                    <span className="text-blue-400 font-bold">${state.vaultBalance.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={resetData}
                className="w-full bg-red-900/20 border border-red-500/30 py-4 rounded-xl font-bold text-red-500 hover:bg-red-900/40 transition-all flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-trash-can"></i> CLEAR ALL GAME DATA
              </button>
            </div>
          )}
        </main>

        <nav className="absolute bottom-0 left-0 right-0 h-20 bg-gray-900/90 backdrop-blur-md border-t border-white/5 flex items-center justify-around px-2 z-20 pb-env(safe-area-inset-bottom)">
          {[
            { id: 'casino', icon: 'fa-gamepad', label: 'Play', color: 'text-yellow-500' },
            { id: 'vault', icon: 'fa-vault', label: 'Vault', color: 'text-blue-400' },
            { id: 'ai', icon: 'fa-robot', label: 'Joffy', color: 'text-purple-400' },
            { id: 'history', icon: 'fa-clock-rotate-left', label: 'Stats', color: 'text-emerald-400' },
            { id: 'settings', icon: 'fa-sliders', label: 'Config', color: 'text-gray-100' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabId)}
              className={`flex flex-col items-center gap-1 flex-1 py-2 transition-all duration-300 ${activeTab === tab.id ? `${tab.color} scale-110` : 'text-gray-500 hover:text-gray-300'}`}
            >
              <i className={`fa-solid ${tab.icon} text-xl`}></i>
              <span className="text-[9px] font-black uppercase tracking-tighter">{tab.label}</span>
              {activeTab === tab.id && <div className={`w-1 h-1 rounded-full ${tab.color.replace('text', 'bg')} mt-0.5`}></div>}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default App;
