import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, User, Trash2, Plus, Lightbulb } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../lib/api';
import Button from '../../../components/ui/Button';

const QUICK_PROMPTS = [
  'Explain the difference between BFS and DFS',
  'What is dynamic programming? Give an example',
  'How does JWT authentication work?',
  'Explain SOLID principles',
  'What are the key differences between SQL and NoSQL?',
  'How to approach system design interviews?',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [context, setContext] = useState('general');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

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
      toast.error('AI assistant unavailable');
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setChatId(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bot size={24} className="text-primary-400" /> AI Learning Assistant
          </h1>
          <p className="text-gray-400 text-sm mt-1">Your personal interview prep mentor powered by Groq LLaMA</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-primary-500"
          >
            <option value="general">General</option>
            <option value="aptitude">Aptitude</option>
            <option value="coding">Coding</option>
            <option value="interview">Interview</option>
            <option value="system_design">System Design</option>
          </select>
          <Button variant="ghost" size="sm" onClick={clearChat}>
            <Plus size={14} /> New Chat
          </Button>
        </div>
      </div>

      {/* Chat Window */}
      <div className="glass rounded-2xl flex flex-col" style={{ height: '60vh' }}>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-600/20 border border-primary-500/30 flex items-center justify-center mb-4">
                <Bot size={32} className="text-primary-400" />
              </div>
              <p className="text-white font-medium mb-1">Ask me anything about interview prep</p>
              <p className="text-gray-500 text-sm mb-6">I can explain concepts, give hints, and suggest resources</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendMessage(p)}
                    className="text-left text-xs text-gray-400 hover:text-white glass hover:bg-white/10 rounded-xl px-3 py-2 transition-all flex items-center gap-2"
                  >
                    <Lightbulb size={12} className="text-yellow-400 flex-shrink-0" />
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-primary-500/20' : 'bg-accent-600/20'}`}>
                {msg.role === 'user'
                  ? <User size={16} className="text-primary-400" />
                  : <Bot size={16} className="text-accent-400" />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-primary-500/20 text-white rounded-tr-sm'
                  : 'bg-white/5 text-gray-200 rounded-tl-sm'
              }`}>
                {msg.content}
              </div>
            </motion.div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-accent-600/20 flex items-center justify-center flex-shrink-0">
                <Bot size={16} className="text-accent-400" />
              </div>
              <div className="bg-white/5 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-white/10 p-4">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about concepts, get hints, or request explanations..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 text-sm"
            />
            <Button onClick={() => sendMessage()} loading={loading} disabled={!input.trim()}>
              <Send size={16} />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
