import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Image as ImageIcon, Type, Edit3, AlertTriangle } from 'lucide-react';

interface ForgeryReconstructionProps {
  trustScore: number;
}

export function ForgeryReconstruction({ trustScore }: ForgeryReconstructionProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = [
    { title: 'Original Template', icon: ImageIcon, desc: 'Clean, unmodified document template' },
    { title: 'Face Swap', icon: AlertTriangle, desc: 'Original photo replaced via GAN' },
    { title: 'Metadata Stripped', icon: Type, desc: 'EXIF data and creation dates removed' },
    { title: 'Signature Forged', icon: Edit3, desc: 'Digital signature pasted over original' },
    { title: 'Final Forgery', icon: AlertTriangle, desc: 'Tampered document ready' },
  ];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && currentStep < steps.length - 1) {
      timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 2500);
    } else if (currentStep === steps.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep]);

  const handlePlay = () => {
    if (currentStep === steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  };

  if (trustScore >= 50) return null;

  return (
    <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-red-500/20 overflow-hidden flex flex-col h-[600px]">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-red-500/5">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="font-semibold">How It Was Forged</h3>
        </div>
        <button
          onClick={handlePlay}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors text-sm font-medium"
        >
          {currentStep === steps.length - 1 ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {currentStep === steps.length - 1 ? 'Replay' : 'Play Animation'}
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Animation Canvas */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center p-8 overflow-hidden">
          <div className="relative w-full max-w-md aspect-[3/2] bg-white rounded-xl shadow-2xl overflow-hidden">
            {/* Base Document Template */}
            <div className="absolute inset-0 p-6 flex flex-col">
              <div className="w-1/3 h-6 bg-gray-200 rounded mb-8" />
              <div className="flex gap-6">
                {/* Photo Area */}
                <div className="relative w-32 h-40 bg-gray-100 rounded-lg overflow-hidden border-2 border-transparent">
                  {currentStep >= 1 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 1.2 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute inset-0 bg-red-100 flex items-center justify-center"
                    >
                      <img src="https://picsum.photos/seed/fakeface/200/300" alt="Fake Face" className="w-full h-full object-cover mix-blend-multiply" />
                    </motion.div>
                  )}
                  {currentStep >= 1 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute inset-0 border-4 border-red-500 rounded-lg"
                    />
                  )}
                </div>
                {/* Text Fields */}
                <div className="flex-1 flex flex-col gap-4">
                  <div className="w-full h-4 bg-gray-200 rounded" />
                  <div className="w-3/4 h-4 bg-gray-200 rounded" />
                  <div className="w-5/6 h-4 bg-gray-200 rounded" />
                  
                  {/* Metadata Area */}
                  <div className="mt-auto relative">
                    <div className="text-[10px] text-gray-400 font-mono">
                      {currentStep < 2 ? (
                        <>
                          <div>EXIF: iPhone 13 Pro</div>
                          <div>Date: 2023-10-15 14:30:00</div>
                          <div>Loc: 37.7749° N, 122.4194° W</div>
                        </>
                      ) : (
                        <motion.div
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 1 }}
                        >
                          <div>EXIF: iPhone 13 Pro</div>
                          <div>Date: 2023-10-15 14:30:00</div>
                          <div>Loc: 37.7749° N, 122.4194° W</div>
                        </motion.div>
                      )}
                    </div>
                    {currentStep >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: '100%' }}
                        className="absolute inset-0 bg-red-500/20"
                      />
                    )}
                  </div>
                </div>
              </div>
              
              {/* Signature Area */}
              <div className="mt-auto self-end w-40 h-16 relative border-b border-gray-300">
                <AnimatePresence>
                  {currentStep >= 3 && (
                    <motion.div
                      initial={{ x: 100, opacity: 0, rotate: -10 }}
                      animate={{ x: 0, opacity: 1, rotate: 0 }}
                      className="absolute bottom-1 right-0 text-red-600 font-signature text-3xl"
                    >
                      John Doe
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Final Overlay */}
            {currentStep === 4 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-red-500/10 pointer-events-none flex items-center justify-center"
              >
                <div className="px-6 py-2 border-4 border-red-500 text-red-500 font-bold text-4xl uppercase tracking-widest transform -rotate-12 opacity-50">
                  Forged
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="w-full md:w-80 bg-black/20 p-6 border-t md:border-t-0 md:border-l border-white/5 overflow-y-auto">
          <div className="space-y-6">
            {steps.map((step, index) => {
              const isActive = index === currentStep;
              const isPast = index < currentStep;
              const Icon = step.icon;
              
              return (
                <div key={index} className="relative flex gap-4">
                  {/* Connecting Line */}
                  {index < steps.length - 1 && (
                    <div className={`absolute left-4 top-10 bottom-[-24px] w-0.5 ${isPast ? 'bg-red-500' : 'bg-white/10'}`} />
                  )}
                  
                  {/* Icon */}
                  <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-500 ${
                    isActive ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 
                    isPast ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-500'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  
                  {/* Content */}
                  <div className={`flex-1 pt-1 transition-opacity duration-500 ${isActive || isPast ? 'opacity-100' : 'opacity-40'}`}>
                    <h4 className={`font-medium text-sm mb-1 ${isActive ? 'text-red-400' : 'text-white'}`}>
                      Step {index + 1}: {step.title}
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
