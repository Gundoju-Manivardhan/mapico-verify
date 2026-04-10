import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, CheckCircle2, FileBadge, Download, LayoutDashboard, AlertTriangle, ShieldAlert, Share2, Copy, X } from 'lucide-react';
import { TrustScorePanel } from './TrustScorePanel';
import { DocumentViewer } from './DocumentViewer';
import { AIChatPanel } from './AIChatPanel';
import { ForgeryReconstruction } from './ForgeryReconstruction';
import { StressTestModal } from './StressTestModal';
import { AnalysisResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../translations';

interface DashboardViewProps {
  onReset: () => void;
  file?: File | null;
  analysisResult?: AnalysisResult | null;
}

export function DashboardView({ onReset, file, analysisResult }: DashboardViewProps) {
  const { language } = useLanguage();
  const t = useTranslation(language);
  const [activeTab, setActiveTab] = useState<'results' | 'forgery'>('results');
  const [isStressTestOpen, setIsStressTestOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareLink, setShareLink] = useState('');

  const trustScore = analysisResult?.trustScore ?? 85;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  const handleDownload = () => {
    alert(t.reportDownloaded);
  };

  const handleShare = () => {
    const randomId = Math.random().toString(36).substring(2, 10);
    setShareLink(`https://mapicoverify.com/r/${randomId}`);
    setIsShareOpen(true);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    alert("Link copied!");
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col p-6 max-w-[1800px] mx-auto w-full min-h-[900px] lg:min-h-[700px] relative"
    >
      <StressTestModal isOpen={isStressTestOpen} onClose={() => setIsStressTestOpen(false)} />
      
      {/* Share Modal */}
      <AnimatePresence>
        {isShareOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-brand-bg border border-white/10 rounded-3xl shadow-2xl overflow-hidden p-8"
            >
              <button onClick={() => setIsShareOpen(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Share2 className="w-6 h-6 text-brand-blue" />
                Share Verification
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                Share this link with employers, landlords, or banks as proof of verification. Recipients can view the trust score and verdict without uploading anything.
              </p>
              <div className="flex items-center gap-2 mb-6">
                <input 
                  type="text" 
                  readOnly 
                  value={shareLink} 
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-mono text-sm focus:outline-none"
                />
                <button onClick={copyLink} className="p-3 rounded-xl bg-brand-blue/20 text-brand-blue hover:bg-brand-blue/30 transition-colors border border-brand-blue/30">
                  <Copy className="w-5 h-5" />
                </button>
              </div>
              <button onClick={copyLink} className="w-full py-3 rounded-xl bg-brand-blue text-black font-bold hover:bg-white transition-colors shadow-[0_0_20px_rgba(0,229,255,0.2)]">
                Copy Link
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 shrink-0 gap-4">
        <div className="flex items-center gap-6">
          <button 
            onClick={onReset}
            className="flex items-center gap-2 text-gray-400 hover:text-white hover:bg-white/5 px-4 py-2 rounded-lg transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            New Analysis
          </button>
          <div className="h-6 w-px bg-white/10" />
          <div className="flex items-center gap-2 text-gray-300">
            <FileBadge className="w-5 h-5 text-brand-purple" />
            <span className="text-sm font-medium">{t.detectedType}:</span>
            <span className="text-sm font-bold text-white bg-white/10 px-2 py-0.5 rounded">
              {analysisResult ? analysisResult.documentType[language] : (file ? (file.type.includes('pdf') ? 'PDF Document' : 'Image Document') : 'US Passport')}
            </span>
            {analysisResult?.isIndianFormat && (
              <span className="text-xs font-bold text-brand-blue bg-brand-blue/10 border border-brand-blue/20 px-2 py-0.5 rounded ml-2">
                {t.indianFormatDetected}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-black/40 backdrop-blur-md rounded-lg p-1 border border-white/10">
            <button
              onClick={() => setActiveTab('results')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'results' ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Analysis Results
            </button>
            {trustScore < 50 && (
              <button
                onClick={() => setActiveTab('forgery')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'forgery' ? 'bg-red-500/20 text-red-400' : 'text-gray-400 hover:text-red-400'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                How It Was Forged
              </button>
            )}
          </div>
          
          {trustScore > 70 && (
            <button 
              onClick={() => setIsStressTestOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 font-semibold hover:bg-orange-500/20 transition-colors shadow-[0_0_15px_rgba(249,115,22,0.1)]"
            >
              <ShieldAlert className="w-4 h-4" />
              Stress Test
            </button>
          )}

          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <CheckCircle2 className="w-4 h-4" />
            Analysis Complete
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-white font-semibold hover:bg-white/20 transition-colors border border-white/20"
            >
              <Share2 className="w-4 h-4" />
              Share Verification
            </button>
            <button 
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-blue text-black font-semibold hover:bg-white transition-colors shadow-[0_0_15px_rgba(0,229,255,0.2)]"
            >
              <Download className="w-4 h-4" />
              {t.downloadReport}
            </button>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 min-h-0 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'results' ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full"
            >
              {/* Left Column: Trust Score & Findings */}
              <motion.div variants={itemVariants} className="lg:col-span-3 flex flex-col min-h-0">
                <TrustScorePanel analysisResult={analysisResult} />
              </motion.div>

              {/* Center Column: Document Viewer */}
              <motion.div variants={itemVariants} className="lg:col-span-5 flex flex-col min-h-0">
                <DocumentViewer file={file} analysisResult={analysisResult} />
              </motion.div>

              {/* Right Column: AI Chat */}
              <motion.div variants={itemVariants} className="lg:col-span-4 flex flex-col min-h-0">
                <AIChatPanel analysisResult={analysisResult} />
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="forgery"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <ForgeryReconstruction trustScore={trustScore} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
