import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, User, Plus, Lightbulb, Copy, Check, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';

const QUICK_PROMPTS = [
  'Explain this DSA problem',
  'Create a study plan',
  'Prepare me for a Java interview',
  'Review my resume',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [context, setContext] = useState('general');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');

    const userMsg = { role: 'user', content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.post('/ai-assistant/chat', {
        message: msg,
        context,
        chatId,
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.response }]);
      if (!chatId) setChatId(res.data.chatId);
    } catch {
      toast.error('AI mentor service unavailable');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setChatId(null);
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success('Copied response!');
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-4">
      
      {/* Spec #14 Header: Cognexa AI Mentor */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B625D6]">PERSONAL MENTOR</span>
          <h1 className="text-2xl font-extrabold text-[#151522] flex items-center gap-2">
            <Bot size={24} className="text-[#B625D6]" /> Cognexa AI Mentor
          </h1>
          <p className="text-xs text-[#5F6070] mt-0.5">Your personal interview preparation assistant powered by Groq LLaMA 3.3 70B.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="bg-white border border-[#E9E7EF] rounded-xl px-3 py-2 text-[#151522] text-xs font-semibold focus:outline-none focus:border-[#B625D6]"
          >
            <option value="general">General Mentorship</option>
            <option value="aptitude">Aptitude Reasoning</option>
            <option value="coding">Coding & DSA</option>
            <option value="interview">Mock Interview</option>
            <option value="system_design">System Design</option>
          </select>
          <Button variant="secondary" size="sm" onClick={clearChat}>
            <Plus size={14} /> New Chat
          </Button>
        </div>
      </div>

      {/* Main Spec #14 Chat Window: White/light background, User msgs soft purple/pink, AI msgs light gray/white */}
      <div className="bg-white rounded-3xl border border-[#E9E7EF] shadow-xs flex flex-col overflow-hidden" style={{ height: '62vh' }}>
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFAFC]">
          
          {/* Quick Prompts (Spec #14) */}
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-14 h-14 rounded-2xl bg-[#F4E8FF] flex items-center justify-center mb-4">
                <Bot size={28} className="text-[#B625D6]" />
              </div>
              <h3 className="text-base font-bold text-[#151522] mb-1">How can Cognexa AI Mentor help you today?</h3>
              <p className="text-xs text-[#5F6070] mb-6 max-w-xs">Ask questions, request study paths, or prepare for technical rounds.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="text-left text-xs font-bold text-[#151522] bg-white p-3 rounded-xl border border-[#E9E7EF] shadow-xs hover:border-[#B625D6] hover:text-[#B625D6] transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Lightbulb size={14} className="text-amber-500 flex-shrink-0" />
                    <span>"{p}"</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-xs ${
                msg.role === 'user' ? 'bg-[#B625D6]' : 'bg-slate-800'
              }`}>
                {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
              </div>
              
              <div className={`relative max-w-[82%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap group border ${
                msg.role === 'user'
                  ? 'bg-[#F4E8FF] text-[#151522] border-purple-200/80 rounded-tr-none font-medium'
                  : 'bg-white text-[#151522] border-[#E9E7EF] rounded-tl-none shadow-xs'
              }`}>
                {msg.content}
                
                {msg.role === 'assistant' && (
                  <button
                    onClick={() => copyToClipboard(msg.content, i)}
                    className="absolute top-2.5 right-2.5 p-1 rounded-lg bg-slate-100 text-[#5F6070] hover:text-[#151522] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Copy text"
                  >
                    {copiedIndex === i ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  </button>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center flex-shrink-0">
                <Bot size={15} />
              </div>
              <div className="bg-white border border-[#E9E7EF] rounded-2xl rounded-tl-none px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#B625D6] font-bold mr-1">Cognexa Mentor typing</span>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#B625D6] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input (Spec #14: Ask Cognexa anything... [Send]) */}
        <div className="border-t border-[#E9E7EF] p-4 bg-white">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask Cognexa anything..."
              className="flex-1 bg-[#FAFAFC] border border-[#E9E7EF] rounded-xl px-4 py-3 text-[#151522] placeholder-[#8A8B98] focus:outline-none focus:border-[#B625D6] text-xs sm:text-sm font-medium"
            />
            <Button variant="primary" onClick={() => sendMessage()} loading={loading} disabled={!input.trim()}>
              <Send size={15} /> Send
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
