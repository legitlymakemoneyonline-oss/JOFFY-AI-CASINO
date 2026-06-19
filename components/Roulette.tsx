
import React, { useState, useRef } from 'react';
import { ROULETTE_NUMBERS } from '../constants';

interface RouletteProps {
  onSpin: (betAmount: number, won: boolean, multiplier: number) => Promise<void>;
  balance: number;
}

export const Roulette: React.FC<RouletteProps> = ({ onSpin, balance }) => {
  const [betAmount, setBetAmount] = useState(10);
  const [selectedBet, setSelectedBet] = useState<'red' | 'black' | 'green' | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const handleSpin = async () => {
    if (!selectedBet || isSpinning || betAmount > balance || betAmount <= 0) return;

    setIsSpinning(true);
    setResult(null);

    // Determine result index visually and logically at the start of spin
    const targetIndex = Math.floor(Math.random() * ROULETTE_NUMBERS.length);
    const resultItem = ROULETTE_NUMBERS[targetIndex];
    
    // Calculate winning state
    const won = selectedBet === resultItem.color;
    const multiplier = resultItem.color === 'green' ? 35 : 2;

    const extraSpins = 6 + Math.floor(Math.random() * 4);
    const targetAngle = (targetIndex * (360 / ROULETTE_NUMBERS.length));
    const newRotation = rotation + (extraSpins * 360) + (360 - targetAngle);
    
    setRotation(newRotation);

    // Wait for animation to finish
    setTimeout(async () => {
      setIsSpinning(false);
      const colorEmoji = resultItem.color === 'red' ? '🔴' : resultItem.color === 'black' ? '⚫' : '🟢';
      setResult(`${colorEmoji} ${resultItem.num} (${resultItem.color.toUpperCase()})`);
      
      // Update balance in parent
      await onSpin(betAmount, won, multiplier);
    }, 4000);
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <div className="relative w-64 h-64 sm:w-80 sm:h-80">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[24px] border-t-yellow-500 z-10 drop-shadow-md"></div>
        <div 
          ref={wheelRef}
          className="w-full h-full rounded-full border-4 border-yellow-600 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative transition-transform duration-[4000ms] cubic-bezier(0.15, 0, 0.15, 1)"
          style={{ 
            transform: `rotate(${rotation}deg)`,
            background: `conic-gradient(from 0deg, ${ROULETTE_NUMBERS.map((n, i) => 
              `${n.color === 'red' ? '#8b0000' : n.color === 'black' ? '#000000' : '#006400'} ${(i * 360 / 37)}deg ${((i + 1) * 360 / 37)}deg`
            ).join(', ')})`
          }}
        >
          {ROULETTE_NUMBERS.map((item, i) => {
             const angle = (i * 360 / 37) - 90;
             const rad = 115;
             const x = Math.cos(angle * Math.PI / 180) * rad;
             const y = Math.sin(angle * Math.PI / 180) * rad;
             return (
               <div key={i} className="absolute text-[9px] font-black text-white/90 select-none pointer-events-none" style={{ left: `calc(50% + ${x}px - 6px)`, top: `calc(50% + ${y}px - 6px)`, transform: `rotate(${angle + 90}deg)` }}>
                 {item.num}
               </div>
             );
          })}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-700 rounded-full flex items-center justify-center text-3xl shadow-inner border border-white/20 z-10">🎰</div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] rounded-full border border-white/5 pointer-events-none"></div>
        </div>
      </div>

      <div className="text-center h-12 flex flex-col items-center justify-center">
        {result ? (
          <div className="animate-in zoom-in duration-300 flex flex-col items-center">
             <span className="text-2xl font-black text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]">{result}</span>
          </div>
        ) : isSpinning ? (
          <span className="text-gray-400 italic tracking-widest animate-pulse uppercase text-xs font-bold">Rien ne va plus...</span>
        ) : (
          <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">Select color & Spin</span>
        )}
      </div>

      <div className="w-full max-w-sm space-y-4">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Bet Amount</label>
          <div className="relative">
             <span className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-500 font-bold">$</span>
             <input 
              type="number" 
              value={betAmount} 
              onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full bg-gray-950 border border-white/10 rounded-2xl pl-8 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 text-xl font-black transition-all shadow-inner"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'red', label: 'RED', mult: '2x', color: 'bg-red-600', ring: 'ring-red-500' },
            { id: 'black', label: 'BLACK', mult: '2x', color: 'bg-gray-800', ring: 'ring-gray-600' },
            { id: 'green', label: 'ZERO', mult: '35x', color: 'bg-green-600', ring: 'ring-green-500' }
          ].map(bet => (
            <button 
              key={bet.id}
              onClick={() => setSelectedBet(bet.id as any)}
              className={`flex flex-col items-center py-3 rounded-2xl font-black transition-all border-2 ${selectedBet === bet.id ? `${bet.color} border-yellow-400 text-white scale-105 shadow-xl ring-2 ${bet.ring}` : 'bg-gray-800/40 border-white/5 text-gray-400 hover:bg-gray-800/60'}`}
            >
              <span className="text-sm">{bet.label}</span>
              <span className="text-[10px] opacity-60">{bet.mult}</span>
            </button>
          ))}
        </div>

        <button 
          onClick={handleSpin}
          disabled={isSpinning || !selectedBet || betAmount > balance}
          className="w-full bg-gradient-to-b from-yellow-400 to-yellow-600 hover:from-yellow-300 hover:to-yellow-500 disabled:from-gray-800 disabled:to-gray-900 py-5 rounded-2xl font-black text-gray-900 text-xl shadow-[0_8px_30px_rgba(202,138,4,0.3)] transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          {isSpinning ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-bolt"></i>}
          LET IT RIDE
        </button>
      </div>
    </div>
  );
};
