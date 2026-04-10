import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Zap, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PaywallModal({ isOpen, onClose, featureName, isLimitReached }: { isOpen: boolean, onClose: () => void, featureName: string, isLimitReached?: boolean }) {
  const { upgradeToPro } = useAuth();

  const handleUpgrade = () => {
    upgradeToPro();
    alert("Upgraded to Pro! 🎉");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-brand-bg border border-brand-blue/30 rounded-3xl shadow-[0_0_50px_rgba(0,229,255,0.15)] overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-blue to-brand-purple" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-8 text-center">
            <div className="w-16 h-16 mx-auto bg-brand-blue/10 rounded-2xl flex items-center justify-center mb-6 border border-brand-blue/20">
              <Zap className="w-8 h-8 text-brand-blue" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-3">
              {isLimitReached ? "Scan Limit Reached" : "Upgrade to Pro"}
            </h2>
            
            <p className="text-gray-300 mb-8 leading-relaxed">
              {isLimitReached 
                ? "You've used all 10 free scans for this month. Upgrade to Pro or wait until next month."
                : `${featureName} is a Pro feature. Upgrade to Pro for ₹4,000/month to access this and 2,000 scans/month.`
              }
            </p>

            <ul className="text-left space-y-3 mb-8 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                2,000 scans per month
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                Full REST API access
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-blue" />
                Video KYC & Batch Upload
              </li>
            </ul>

            <div className="space-y-3">
              <button
                onClick={handleUpgrade}
                className="w-full py-3.5 rounded-xl bg-brand-blue text-black font-bold hover:bg-white transition-colors shadow-[0_0_20px_rgba(0,229,255,0.3)]"
              >
                Upgrade to Pro — ₹4,000/mo
              </button>
              <button
                onClick={onClose}
                className="w-full py-3.5 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
