
import React from 'react';
import { Card, Suit } from '../types';

interface CardUIProps {
  card: Card;
  hidden?: boolean;
}

export const CardUI: React.FC<CardUIProps> = ({ card, hidden }) => {
  const isRed = card.suit === Suit.Hearts || card.suit === Suit.Diamonds;
  
  if (hidden) {
    return (
      <div className="w-16 h-24 sm:w-20 sm:h-28 bg-gradient-to-br from-red-800 to-red-950 rounded-lg shadow-xl border-2 border-white/20 flex items-center justify-center animate-card-deal">
        <div className="text-white text-2xl opacity-40">🎰</div>
      </div>
    );
  }

  return (
    <div className={`w-16 h-24 sm:w-20 sm:h-28 bg-white rounded-lg shadow-xl border-2 border-white/10 flex flex-col justify-between p-2 animate-card-deal ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-bold">{card.value}</span>
        <span className="text-sm">{card.suit}</span>
      </div>
      <div className="text-3xl self-center opacity-80">{card.suit}</div>
      <div className="flex flex-col leading-none items-end rotate-180">
        <span className="text-lg font-bold">{card.value}</span>
        <span className="text-sm">{card.suit}</span>
      </div>
    </div>
  );
};
