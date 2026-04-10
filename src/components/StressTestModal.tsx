import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Terminal, Shield, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface StressTestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StressTestModal({ isOpen, onClose }: StressTestModalProps) {
  const [currentTest, setCurrentTest] = useState(-1);
  const [isComplete, setIsComplete] = useState(false);

  const tests = [
    { name: 'Injecting adversarial noise...', pass: true },
    { name: 'Testing against Llama-3 vision...', pass: true },
    { name: 'Checking for invisible watermark bypass...', pass: false },
    { name: 'Running GAN inversion attack...', pass: true },
    { name: 'Testing MRZ checksum spoofing...', pass: true },
    { name: 'Applying deepfake lighting models...', pass: true },
    { name: 'Testing microprint reconstruction...', pass: false },
    { name: 'Running font-matching heuristics...', pass: true },
    { name: 'Testing hologram reflection bypass...', pass: true },
    { name: 'Analyzing compression artifact consistency...', pass: true },
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentTest(-1);
      setIsComplete(false);
      return;
    }

    let timer: NodeJS.Timeout;
    if (currentTest < tests.length) {
      timer = setTimeout(() => {
        setCurrentTest(prev => prev + 1);
      }, 800);
    } else if (currentTest === tests.length) {
      setTimeout(() => setIsComplete(true), 1000);
    }

    return () => clearTimeout(timer);
  }, [isOpen, currentTest]);

  if (!isOpen) return null;

  const passedTests = tests.filter(t => t.pass).length;
  const resistanceScore = Math.round((passedTests / tests.length) * 100);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
      >
        <div className="relative w-full max-w-2xl bg-gray-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-black/50">
            <div className="flex items-center gap-2 text-white">
              <Terminal className="w-5 h-5 text-brand-blue" />
              <span className="font-medium font-mono">Adversarial Stress Test</span>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Terminal Window */}
          <div className="flex-1 p-6 bg-[#0a0a0a] font-mono text-sm overflow-y-auto custom-scrollbar">
            <div className="text-gray-500 mb-4">
              $ init_stress_test --target=document_01 --aggressiveness=high<br/>
              [SYSTEM] Initializing AI attack vectors...<br/>
              [SYSTEM] Target acquired. Commencing tests...
            </div>

            <div className="space-y-2">
              {tests.map((test, index) => {
                if (index > currentTest) return null;
                
                const isRunning = index === currentTest;
                
                return (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-3"
                  >
                    <span className="text-gray-500 shrink-0">[{String(index + 1).padStart(2, '0')}/10]</span>
                    <span className={isRunning ? 'text-brand-blue animate-pulse' : 'text-gray-300'}>
                      {test.name}
                    </span>
                    {!isRunning && (
                      <span className={`ml-auto font-bold ${test.pass ? 'text-green-500' : 'text-red-500'}`}>
                        {test.pass ? '[PASS]' : '[FAIL]'}
                      </span>
                    )}
                  </motion.div>
                );
              })}
              
              {currentTest < tests.length && (
                <div className="flex items-center gap-2 mt-4 text-brand-blue animate-pulse">
                  <span className="w-2 h-4 bg-brand-blue" />
                  Processing...
                </div>
              )}
            </div>

            {isComplete && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 pt-6 border-t border-white/10"
              >
                <div className="text-center mb-6">
                  <div className="text-gray-400 mb-2">Forgery Resistance Score</div>
                  <div className={`text-5xl font-bold ${resistanceScore >= 80 ? 'text-green-500' : 'text-orange-500'}`}>
                    {resistanceScore}%
                  </div>
                </div>

                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-brand-blue" />
                    Security Recommendations
                  </h4>
                  <ul className="space-y-2 text-gray-400 text-xs">
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" />
                      Add invisible digital watermarking to prevent bypass attacks.
                    </li>
                    <li className="flex items-start gap-2">
                      <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" />
                      Enhance microprint resolution to defeat high-res scanning.
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3 h-3 text-green-500 shrink-0 mt-0.5" />
                      Current hologram reflections are robust against GAN inversion.
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
