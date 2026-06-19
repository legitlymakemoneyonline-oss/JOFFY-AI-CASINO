
import React from 'react';
import { Transaction } from '../types';

interface HistoryProps {
  history: Transaction[];
}

export const History: React.FC<HistoryProps> = ({ history }) => {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-gray-500">
        <i className="fa-solid fa-receipt text-5xl mb-4 opacity-20"></i>
        <p>No transactions yet</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      {history.map((tx) => (
        <div key={tx.id} className="bg-gray-900/60 border border-white/5 rounded-2xl p-4 flex justify-between items-center hover:bg-gray-900 transition-colors">
          <div className="flex gap-4 items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
              tx.type === 'win' ? 'bg-green-500/20 text-green-500' : 
              tx.type === 'loss' ? 'bg-red-500/20 text-red-500' : 
              'bg-blue-500/20 text-blue-500'
            }`}>
              <i className={`fa-solid ${
                tx.type === 'win' ? 'fa-arrow-trend-up' : 
                tx.type === 'loss' ? 'fa-arrow-trend-down' : 
                'fa-shuffle'
              }`}></i>
            </div>
            <div>
              <p className="font-bold text-sm text-gray-100">{tx.description}</p>
              <p className="text-[10px] text-gray-500 font-medium">
                {new Date(tx.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
          <div className={`font-black text-right ${
            tx.type === 'win' ? 'text-green-500' : 
            tx.type === 'loss' ? 'text-red-500' : 
            'text-blue-400'
          }`}>
            {tx.type === 'win' ? '+' : tx.type === 'loss' ? '-' : ''}${tx.amount.toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
};
