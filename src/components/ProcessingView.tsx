import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, FileSearch, ShieldAlert, FileCheck2, Cpu } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../translations';

export function ProcessingView() {
  const [currentStep, setCurrentStep] = useState(0);
  const { language } = useLanguage();
  const t = useTranslation(language);

  const steps = [
    { id: 1, label: t.extracting, icon: Scan },
    { id: 2, label: t.layout, icon: FileSearch },
    { id: 3, label: t.anomalies, icon: ShieldAlert },
    { id: 4, label: t.report, icon: FileCheck2 },
    { id: 5, label: "Finalizing Forensic Verdict", icon: Cpu },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        return prev;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="flex-1 flex flex-col p-6 relative">
      {/* Background Data Stream Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: '100vh', opacity: [0, 1, 0] }}
            transition={{ 
              duration: Math.random() * 2 + 2, 
              repeat: Infinity, 
              delay: Math.random() * 2,
              ease: "linear" 
            }}
            className="absolute w-px h-32 bg-gradient-to-b from-transparent via-brand-blue to-transparent"
            style={{ left: `${Math.random() * 100}%` }}
          />
        ))}
      </div>

      <div className="w-full max-w-lg m-auto py-8 relative z-10">
        <div className="text-center mb-16 relative">
          <div className="w-32 h-32 mx-auto relative flex items-center justify-center mb-8">
            {/* Complex Scanner Rings */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-brand-blue/30 border-t-brand-blue border-r-brand-blue shadow-[0_0_30px_rgba(0,229,255,0.2)]"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="absolute inset-3 rounded-full border border-brand-purple/30 border-b-brand-purple border-l-brand-purple"
            />
            <motion.div 
              animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-8 rounded-full bg-brand-blue/10 blur-md"
            />
            <Cpu className="w-10 h-10 text-white relative z-10" />
          </div>
          <h2 className="text-3xl font-semibold mb-3 tracking-tight">AI Analysis in Progress</h2>
          <p className="text-brand-blue font-mono text-sm uppercase tracking-widest animate-pulse">
            Processing Document Data
          </p>
        </div>

        <div className="space-y-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;

            return (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
                className={`flex items-center gap-5 p-5 rounded-2xl border backdrop-blur-sm transition-all duration-500 ${
                  isActive 
                    ? 'bg-brand-blue/10 border-brand-blue/40 shadow-[0_0_20px_rgba(0,229,255,0.1)] scale-105' 
                    : isCompleted
                      ? 'bg-white/5 border-white/10'
                      : 'bg-transparent border-transparent opacity-30'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-500 shrink-0 ${
                  isActive 
                    ? 'bg-brand-blue/20 text-brand-blue shadow-inner' 
                    : isCompleted
                      ? 'bg-white/10 text-white'
                      : 'bg-white/5 text-gray-500'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-lg truncate transition-colors duration-500 ${
                    isActive ? 'text-brand-blue' : isCompleted ? 'text-white' : 'text-gray-500'
                  }`}>
                    {step.label}
                  </div>
                  <AnimatePresence>
                    {isActive && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2"
                      >
                        <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 1.1, ease: "linear" }}
                            className="h-full bg-gradient-to-r from-brand-blue to-brand-purple rounded-full"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {isCompleted && (
                  <motion.div
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    type="spring"
                    className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center shrink-0 border border-green-500/30"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
