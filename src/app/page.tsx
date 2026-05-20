"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [localInput, setLocalInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: Math.random().toString(),
      role: 'user',
      content: textToSend,
    };
    
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLocalInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      // KORRIGJIMI: Heqim useChat-in e gabuar dhe lexojmë tekstin e error-it nëse ka
      if (!response.ok) {
        const errorText = await response.text();
        setMessages(prev => [...prev, { 
          id: Math.random().toString(), 
          role: 'assistant', 
          content: `❌ Gabim nga serveri: ${errorText || 'Nuk mund të lidhet me AI'}` 
        }]);
        setIsLoading(false);
        return;
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      const assistantMessageId = Math.random().toString();
      let assistantContent = "";

      setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const cleanedChunk = chunk.replace(/^\d+:"/g, '').replace(/"$/g, '').replace(/\\n/g, '\n');
        assistantContent += cleanedChunk;

        setMessages(prev => 
          prev.map(msg => msg.id === assistantMessageId ? { ...msg, content: assistantContent } : msg)
        );
      }

    } catch (error: any) {
      setMessages(prev => [...prev, { 
        id: Math.random().toString(), 
        role: 'assistant', 
        content: `❌ Gabim rrjeti: ${error.message}` 
      }]);
    } {
      setIsLoading(false);
    }
  };

  const onSubmitForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    sendMessage(localInput);
  };

  const handleSuggestionClick = (suggestionText: string) => {
    sendMessage(suggestionText);
  };

  return (
    <div className="flex flex-col h-screen bg-black text-zinc-300 font-sans antialiased">
      
      {/* HEADER: Kosovo Concierge */}
      <header className="border-b border-zinc-900 bg-zinc-950/60 backdrop-blur-md px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/10">
          <span className="text-black font-black text-xs tracking-tighter">KC</span>
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-wider text-amber-500 uppercase leading-none">
            Kosovo Concierge
          </h1>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5">
            Premium AI Travel Assistant
          </p>
        </div>
      </header>

      {/* BISEDA */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-2xl mx-auto w-full flex flex-col justify-between">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 text-center my-auto space-y-6">
            <div className="w-14 h-14 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-medium tracking-wide text-zinc-200">Curate Your Kosovo Journey</h2>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">Discover the hidden gems of the Balkans with our premium travel intelligence.</p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button type="button" onClick={() => handleSuggestionClick("Luxury Dining in Prishtina")} className="px-4 py-2 rounded-full bg-zinc-950 border border-zinc-850 text-xs text-zinc-400 hover:text-amber-400 transition-all duration-300">Luxury Dining in Prishtina</button>
              <button type="button" onClick={() => handleSuggestionClick("Rugova Mountains Itinerary")} className="px-4 py-2 rounded-full bg-zinc-950 border border-zinc-850 text-xs text-zinc-400 hover:text-amber-400 transition-all duration-300">Rugova Mountains Itinerary</button>
              <button type="button" onClick={() => handleSuggestionClick("Prizren Walking Tour")} className="px-4 py-2 rounded-full bg-zinc-950 border border-zinc-850 text-xs text-zinc-400 hover:text-amber-400 transition-all duration-300">Prizren Walking Tour</button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 w-full">
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role !== 'user' && <div className="w-7 h-7 rounded-full bg-zinc-900 border border-amber-500/40 flex items-center justify-center text-[10px] font-serif text-amber-500 flex-shrink-0 mt-1">K</div>}
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-xs leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-zinc-900/80 border border-zinc-800 text-zinc-200 rounded-tr-none' : 'bg-zinc-950 border border-amber-500/15 text-zinc-300 rounded-tl-none'}`}>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <div className="w-7 h-7 rounded-full bg-zinc-900 border border-amber-500/20 flex items-center justify-center text-[10px] text-amber-500 flex-shrink-0 animate-spin">O</div>
                <div className="bg-zinc-950 border border-zinc-900 px-4 py-3 rounded-2xl text-[11px] text-zinc-500 animate-pulse">Duke u menduar...</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* INPUT */}
      <footer className="p-4 max-w-2xl mx-auto w-full bg-gradient-to-t from-black via-black to-transparent">
        <form onSubmit={onSubmitForm} className="relative flex items-center">
          <input value={localInput} onChange={(e) => setLocalInput(e.target.value)} placeholder="Ask for recommendations, itineraries, or hidden gems..." className="w-full bg-zinc-950/80 border border-zinc-850 rounded-full pl-5 pr-14 py-4 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-500/30 transition-all shadow-lg" />
          <button type="submit" disabled={isLoading || !localInput.trim()} className="absolute right-2.5 p-2 rounded-full bg-amber-500 text-black disabled:bg-zinc-900 disabled:text-zinc-600 transition-all shadow-md">
            <svg className="w-3.5 h-3.5 transform rotate-45" fill="currentColor" viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z" /></svg>
          </button>
        </form>
      </footer>
    </div>
  );
}