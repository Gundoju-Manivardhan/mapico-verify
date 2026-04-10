import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { UploadCloud, FileText, Shield, Zap, Lock, Camera } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../translations';
import { LiveScanModal } from './LiveScanModal';

interface UploadViewProps {
  onUpload: (file?: File) => void;
}

export function UploadView({ onUpload }: UploadViewProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLiveScanOpen, setIsLiveScanOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { language } = useLanguage();
  const t = useTranslation(language);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files[0]);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6">
      <LiveScanModal 
        isOpen={isLiveScanOpen} 
        onClose={() => setIsLiveScanOpen(false)} 
        onCapture={(file) => onUpload(file)} 
      />
      <div className="w-full max-w-3xl m-auto py-8">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-brand-blue text-xs font-mono mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
            SYSTEM ONLINE
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/50 tracking-tight"
          >
            {t.uploadTitle}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-light"
          >
            {t.uploadSubtitle}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className={`
            relative group rounded-3xl p-1 transition-all duration-500
            ${isDragging ? 'scale-[1.02]' : 'hover:scale-[1.01]'}
          `}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { 
            e.preventDefault(); 
            setIsDragging(false); 
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              onUpload(e.dataTransfer.files[0]); 
            }
          }}
        >
          {/* Animated Border Gradient */}
          <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r transition-opacity duration-500 ${
            isDragging ? 'from-brand-blue via-brand-purple to-brand-blue opacity-100 animate-pulse' : 'from-white/10 to-white/5 opacity-100 group-hover:opacity-50'
          }`} />
          
          <div className="relative bg-black/40 backdrop-blur-xl rounded-[23px] p-12 text-center border border-white/5 h-full flex flex-col items-center justify-center">
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-24 h-24 mb-8 rounded-2xl bg-gradient-to-br from-brand-blue/20 to-brand-purple/20 border border-white/10 flex items-center justify-center relative shadow-[0_0_50px_rgba(0,229,255,0.15)] group-hover:shadow-[0_0_80px_rgba(157,78,221,0.3)] transition-shadow duration-500"
            >
              <div className="absolute inset-0 bg-brand-blue/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <UploadCloud className="w-10 h-10 text-white relative z-10" />
            </motion.div>
            
            <h3 className="text-2xl font-medium mb-3 text-white">{t.dragDrop}</h3>
            <p className="text-gray-400 mb-10 font-light">{t.supports}</p>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".pdf,.jpg,.jpeg,.png" 
            />

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl">
              <button 
                onClick={handleFileSelect}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-black font-semibold hover:bg-gray-100 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {t.selectFile}
              </button>
              <button 
                onClick={() => setIsLiveScanOpen(true)}
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-brand-blue/50 bg-brand-blue/10 text-brand-blue font-semibold hover:bg-brand-blue/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Camera className="w-5 h-5" />
                Live Scan
              </button>
              <button 
                onClick={() => onUpload()}
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-white/10 bg-white/5 text-white font-medium hover:bg-white/10 hover:border-white/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <FileText className="w-5 h-5 text-gray-400" />
                {t.trySample}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { value: '99.9%', label: t.detectionAccuracy, icon: Shield, color: 'text-brand-blue' },
            { value: '< 2s', label: t.processingTime, icon: Zap, color: 'text-brand-purple' },
            { value: 'SOC 2', label: t.certifiedSecure, icon: Lock, color: 'text-white' }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + (i * 0.1), duration: 0.5 }}
              className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors"
            >
              <stat.icon className={`w-6 h-6 mb-4 ${stat.color} opacity-80`} />
              <div className={`font-mono font-bold text-3xl mb-2 ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-gray-500 font-medium uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
