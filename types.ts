
export enum Suit {
  Spades = '♠',
  Hearts = '♥',
  Diamonds = '♦',
  Clubs = '♣'
}

export interface Card {
  suit: Suit;
  value: string;
  rank: number;
}

export type GameType = 'roulette' | 'blackjack';

export interface Transaction {
  id: string;
  type: 'win' | 'loss' | 'borrow' | 'repay' | 'auto_repay';
  amount: number;
  description: string;
  timestamp: string;
  gameType?: GameType;
  betAmount?: number;
  multiplier?: number;
}

export interface AppState {
  balance: number;
  vaultBalance: number;
  borrowedAmount: number;
  history: Transaction[];
  totalWinnings: number;
  totalLosses: number;
}

export type TabId = 'casino' | 'vault' | 'history' | 'settings' | 'ai';
