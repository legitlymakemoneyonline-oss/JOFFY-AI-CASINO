
import React, { useState, useRef, useEffect } from 'react';
import { getAIChatResponse } from '../services/gemini';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
}

const QUICK_STRATEGIES = [
  "Blackjack Tip? 🃏",
  "Roulette Strategy? 🎡",
  "Where do my losses go? 🏦",
  "God Mode? ⚡"
];

export const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', parts: [{ text: "Good evening. I'm Joffy, your personal Pit Boss. The house is open, the ledger is transparent, and your God Mode privileges are recognized. How can I serve you tonight?" }] }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (textOverride?: string) => {
    const userMsg = textOverride || input.trim();
    if (!userMsg || loading) return;

    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', parts: [{ text: userMsg }] }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const responseText = await getAIChatResponse(userMsg, messages);
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: responseText || "The high-stakes room is silent. Try again?" }] }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: "Communication error at the high-stakes table. Try again?" }] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0d0d14]">
      {/* Header */}
      <div className="p-4 bg-purple-900/10 border-b border-white/5 flex items-center justify-between">
         <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-xl shadow-lg ring-2 ring-purple-500/20">
             🤵‍♂️
           </div>
           <div>
             <h4 className="text-sm font-black text-purple-300 uppercase tracking-widest">Pit Boss Joffy</h4>
             <p className="text-[10px] text-green-500 font-bold uppercase flex items-center gap-1">
               <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Executive Status
             </p>
           </div>
         </div>
         <div className="text-[10px] font-black text-purple-400 bg-purple-400/10 px-2 py-1 rounded border border-purple-400/20 uppercase tracking-widest">
           God Mode
         </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"
      >
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm font-medium shadow-xl leading-relaxed ${
              m.role === 'user' 
                ? 'bg-yellow-500 text-gray-900 rounded-tr-none border-b-2 border-yellow-700' 
                : 'bg-gray-800 text-gray-100 rounded-tl-none border border-white/10'
            }`}>
              {m.parts[0].text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-gray-800 text-gray-400 rounded-2xl rounded-tl-none px-4 py-3 text-xs italic flex items-center gap-2 border border-white/5">
               <div className="flex gap-1">
                 <div className="w-1 h-1 bg-gray-500 rounded-full animate-bounce"></div>
                 <div className="w-1 h-1 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                 <div className="w-1 h-1 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
               </div>
               Joffy is analyzing the deck...
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {!loading && (
        <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_STRATEGIES.map((strat) => (
            <button
              key={strat}
              onClick={() => handleSend(strat)}
              className="whitespace-nowrap bg-purple-900/30 border border-purple-500/20 text-purple-300 text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-purple-900/50 transition-colors"
            >
              {strat}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-gray-900/80 backdrop-blur-md">
        <div className="flex gap-2 p-1 bg-gray-950 rounded-2xl border border-white/10 shadow-2xl">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Summon Joffy..."
            className="flex-1 bg-transparent px-4 py-3 focus:outline-none text-sm text-white placeholder-gray-600 font-medium"
          />
          <button 
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="bg-purple-600 hover:bg-purple-500 disabled:bg-gray-800 w-12 h-12 rounded-xl text-white flex items-center justify-center shadow-lg transition-all active:scale-90"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};
