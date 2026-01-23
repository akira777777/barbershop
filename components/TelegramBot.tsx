import React, { useState, useEffect, useRef } from 'react';
import { Send, MoreVertical, Search, Phone, ArrowLeft, Paperclip, Smile } from 'lucide-react';
import { ChatMessage } from '../types';
import { getChatResponse } from '../services/geminiService';

const TelegramBot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Hello! Welcome to Blade & Fade. I am your personal grooming assistant. How can I help you today?', timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Call Gemini API
    const responseText = await getChatResponse(userMsg.text);
    
    setIsTyping(false);
    
    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now(),
    };
    
    setMessages((prev) => [...prev, botMsg]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Format time for messages
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex justify-center items-center h-full bg-zinc-900 p-4">
      {/* Phone Mockup Frame */}
      <div className="w-full max-w-md h-[800px] bg-black rounded-[40px] border-8 border-zinc-800 overflow-hidden relative shadow-2xl flex flex-col">
        
        {/* Telegram Header */}
        <div className="bg-telegram-secondary p-3 flex items-center justify-between text-white shrink-0 z-10 shadow-md">
          <div className="flex items-center gap-4">
            <ArrowLeft size={20} className="text-zinc-300 cursor-pointer" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-barber-400 to-barber-600 flex items-center justify-center text-lg font-bold">
                BF
              </div>
              <div>
                <h3 className="font-semibold text-sm">BladeBot ✂️</h3>
                <p className="text-xs text-telegram-textSecondary">bot</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-zinc-300">
            <Phone size={20} />
            <MoreVertical size={20} />
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 telegram-bg overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 relative shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-telegram-messageOut text-white rounded-br-sm'
                    : 'bg-telegram-messageIn text-white rounded-bl-sm'
                }`}
              >
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                <div className="flex justify-end mt-1">
                  <span className={`text-[11px] ${msg.role === 'user' ? 'text-blue-200' : 'text-zinc-500'}`}>
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {isTyping && (
             <div className="flex justify-start">
             <div className="bg-telegram-messageIn text-white rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1">
               <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce"></span>
               <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-75"></span>
               <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce delay-150"></span>
             </div>
           </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-telegram-secondary p-2 flex items-end gap-2 shrink-0">
            <button className="p-3 text-zinc-400 hover:text-zinc-300">
                <Paperclip size={24} />
            </button>
            <div className="flex-1 bg-[#182533] rounded-2xl flex items-center min-h-[48px] px-3 mb-1">
                <input 
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Message..."
                    className="w-full bg-transparent text-white placeholder-zinc-500 outline-none text-[16px]"
                />
                 <button className="p-1 text-zinc-400 hover:text-zinc-300 ml-2">
                    <Smile size={24} />
                 </button>
            </div>
            {input.trim() ? (
                <button 
                    onClick={handleSend}
                    className="p-3 mb-1 bg-telegram-accent rounded-full text-white shadow-lg hover:bg-opacity-90 transition-all transform hover:scale-105"
                >
                    <Send size={20} className="ml-0.5" />
                </button>
            ) : (
                <button className="p-3 mb-1 text-zinc-400 hover:text-zinc-300">
                     <span className="w-6 h-6 border-2 border-current rounded-full flex items-center justify-center text-xs font-bold">🎤</span>
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default TelegramBot;
