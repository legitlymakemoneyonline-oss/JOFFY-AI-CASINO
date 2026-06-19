
import React, { useState, useCallback } from 'react';
import { Card, Suit } from '../types';
import { VALUES, SUITS } from '../constants';
import { CardUI } from './CardUI';

interface BlackjackProps {
  onGameEnd: (won: boolean | null, betAmount: number, multiplier: number) => Promise<void>;
  balance: number;
}

export const Blackjack: React.FC<BlackjackProps> = ({ onGameEnd, balance }) => {
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [dealerHand, setDealerHand] = useState<Card[]>([]);
  const [gameActive, setGameActive] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [status, setStatus] = useState<string>('Dealer must hit soft 17');
  const [isRevealed, setIsRevealed] = useState(false);

  const createDeck = () => {
    const deck: Card[] = [];
    SUITS.forEach(suit => {
      VALUES.forEach(val => {
        let rank = parseInt(val);
        if (isNaN(rank)) {
          rank = val === 'A' ? 11 : 10;
        }
        deck.push({ suit, value: val, rank });
      });
    });
    return deck.sort(() => Math.random() - 0.5);
  };

  const getScore = (hand: Card[]) => {
    let score = hand.reduce((acc, card) => acc + card.rank, 0);
    let aces = hand.filter(c => c.value === 'A').length;
    while (score > 21 && aces > 0) {
      score -= 10;
      aces--;
    }
    return score;
  };

  const dealInitial = () => {
    if (betAmount > balance) return;
    const deck = createDeck();
    const p1 = deck.pop()!;
    const d1 = deck.pop()!;
    const p2 = deck.pop()!;
    const d2 = deck.pop()!;

    setPlayerHand([p1, p2]);
    setDealerHand([d1, d2]);
    setGameActive(true);
    setIsRevealed(false);
    setStatus('Player to move...');

    const playerVal = getScore([p1, p2]);
    if (playerVal === 21) {
      handleStand([p1, p2], [d1, d2]);
    }
  };

  const handleHit = () => {
    const deck = createDeck();
    const newCard = deck.pop()!;
    const newHand = [...playerHand, newCard];
    setPlayerHand(newHand);
    
    const score = getScore(newHand);
    if (score > 21) {
      setStatus('Bust!');
      setGameActive(false);
      setIsRevealed(true);
      onGameEnd(false, betAmount, 1);
    }
  };

  const handleStand = (currentPHand = playerHand, currentDHand = dealerHand) => {
    setGameActive(false);
    setIsRevealed(true);
    let dHand = [...currentDHand];
    const deck = createDeck();

    while (getScore(dHand) < 17) {
      dHand.push(deck.pop()!);
    }
    setDealerHand(dHand);

    const pScore = getScore(currentPHand);
    const dScore = getScore(dHand);

    if (dScore > 21 || pScore > dScore) {
      setStatus(pScore === 21 && currentPHand.length === 2 ? 'BLACKJACK!' : 'You Win!');
      onGameEnd(true, betAmount, pScore === 21 && currentPHand.length === 2 ? 2.5 : 2);
    } else if (pScore < dScore) {
      setStatus('Dealer Wins!');
      onGameEnd(false, betAmount, 1);
    } else {
      setStatus('Push!');
      onGameEnd(null, betAmount, 1);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="bg-green-950/40 border border-green-800/40 rounded-3xl p-6 relative">
        <div className="space-y-8">
          {/* Dealer Area */}
          <div className="flex flex-col items-center gap-2">
            <h3 className="text-xs uppercase tracking-widest text-white/40 font-bold">Dealer Score: {isRevealed ? getScore(dealerHand) : '?'}</h3>
            <div className="flex gap-2 min-h-[112px]">
              {dealerHand.map((card, i) => (
                <CardUI key={i} card={card} hidden={i === 0 && !isRevealed} />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center">
             <div className="px-4 py-1 bg-black/40 rounded-full border border-white/10 text-xs font-bold text-yellow-500 uppercase">
               {status}
             </div>
          </div>

          {/* Player Area */}
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2 min-h-[112px]">
              {playerHand.map((card, i) => (
                <CardUI key={i} card={card} />
              ))}
            </div>
            <h3 className="text-xs uppercase tracking-widest text-white/40 font-bold">Your Score: {getScore(playerHand)}</h3>
          </div>
        </div>
      </div>

      <div className="w-full max-w-sm mx-auto space-y-4">
        {!gameActive ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-400 uppercase">Bet Amount</label>
              <input 
                type="number" 
                value={betAmount} 
                onChange={(e) => setBetAmount(Math.max(1, parseInt(e.target.value) || 0))}
                className="bg-gray-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-lg transition-all"
              />
            </div>
            <button 
              onClick={dealInitial}
              disabled={betAmount > balance}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 py-4 rounded-xl font-black text-gray-900 text-xl shadow-lg transition-all active:scale-95"
            >
              DEAL CARDS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={handleHit}
              className="bg-green-600 hover:bg-green-500 py-4 rounded-xl font-black text-white text-xl shadow-lg transition-all active:scale-95"
            >
              HIT
            </button>
            <button 
              onClick={() => handleStand()}
              className="bg-red-600 hover:bg-red-500 py-4 rounded-xl font-black text-white text-xl shadow-lg transition-all active:scale-95"
            >
              STAND
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
