import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { AnalysisResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../translations';

interface Message {
  id: string;
  role: 'ai' | 'user';
  content: string;
}

const TypingIndicator = () => (
  <div className="flex gap-1.5 px-2 py-1">
    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-brand-blue rounded-full" />
    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1.5 h-1.5 bg-brand-blue rounded-full" />
    <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1.5 h-1.5 bg-brand-blue rounded-full" />
  </div>
);

interface AIChatPanelProps {
  analysisResult?: AnalysisResult | null;
}

export function AIChatPanel({ analysisResult }: AIChatPanelProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);

  const initialMessageContent = analysisResult 
    ? analysisResult.aiSummary[language]
    : "**Forensic Analysis Complete.**\n\nI have reviewed the US Passport scan. My conclusion is that this document is **highly suspicious** and likely a composite forgery.\n\n**Critical Findings:**\n1. **Deepfake Detected:** The facial geometry and lighting on the portrait are inconsistent with physical photography, strongly indicating a GAN-generated face.\n2. **Signature Forgery:** The signature vector lacks natural pressure variance, suggesting it was digitally pasted.\n\nWould you like me to explain the Error Level Analysis (ELA) on the signature?";

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: initialMessageContent,
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (analysisResult) {
      setMessages([
        {
          id: Date.now().toString(),
          role: 'ai',
          content: analysisResult.aiSummary[language],
        }
      ]);
    }
  }, [analysisResult, language]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: t.chatResponse,
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 2000);
  };

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-white/10 flex items-center gap-4 bg-white/5">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple p-[1px]">
            <div className="w-full h-full bg-black rounded-[11px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-brand-blue" />
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 border-2 border-black rounded-full" />
        </div>
        <div>
          <div className="font-semibold text-white flex items-center gap-2">
            {t.aiInvestigator}
            <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
          </div>
          <div className="text-xs text-brand-blue font-medium tracking-wide uppercase">{t.onlineReady}</div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                msg.role === 'ai' ? 'bg-brand-blue/20 text-brand-blue' : 'bg-brand-purple/20 text-brand-purple'
              }`}>
                {msg.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className={`px-5 py-4 rounded-2xl max-w-[80%] text-sm leading-relaxed shadow-lg ${
                msg.role === 'ai' 
                  ? 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-sm' 
                  : 'bg-gradient-to-br from-brand-purple/30 to-brand-blue/30 border border-white/10 text-white rounded-tr-sm'
              }`}>
                {msg.content.split('\n').map((line, i) => (
                  <p key={i} className={i > 0 ? 'mt-3' : ''}>
                    {line.split('**').map((part, j) => 
                      j % 2 === 1 ? <strong key={j} className="text-white font-semibold">{part}</strong> : part
                    )}
                  </p>
                ))}
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex gap-4"
            >
              <div className="w-8 h-8 rounded-full bg-brand-blue/20 text-brand-blue flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-white/5 border border-white/10 rounded-tl-sm flex items-center">
                <TypingIndicator />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-5 border-t border-white/10 bg-white/5">
        <div className="relative group">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t.askFindings}
            className="w-full bg-black/50 border border-white/10 rounded-2xl pl-5 pr-14 py-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-blue/50 focus:ring-1 focus:ring-brand-blue/50 transition-all shadow-inner"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-brand-blue text-black rounded-xl hover:bg-white disabled:opacity-50 disabled:hover:bg-brand-blue transition-colors shadow-[0_0_15px_rgba(0,229,255,0.3)]"
          >
            <Send className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
