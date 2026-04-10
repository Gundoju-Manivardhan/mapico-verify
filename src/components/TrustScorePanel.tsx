import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, AlertTriangle, Info, Fingerprint, Activity, UserX, FileSignature } from 'lucide-react';
import { AnalysisResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from '../translations';

interface TrustScorePanelProps {
  analysisResult?: AnalysisResult | null;
}

export function TrustScorePanel({ analysisResult }: TrustScorePanelProps) {
  const [score, setScore] = useState(0);
  const { language } = useLanguage();
  const t = useTranslation(language);
  
  const targetScore = analysisResult ? analysisResult.trustScore : 28;
  
  // SVG Circle setup
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const stepTime = duration / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setScore(Math.round(targetScore * easeOutQuart));
      
      if (currentStep >= steps) clearInterval(interval);
    }, stepTime);

    return () => clearInterval(interval);
  }, []);

  const breakdowns = analysisResult ? [
    { label: t.visualAuth, score: analysisResult.breakdown.visual, color: 'bg-red-500' },
    { label: t.facialAnalysis, score: analysisResult.breakdown.facial, color: 'bg-red-500' },
    { label: t.metadataIntegrity, score: analysisResult.breakdown.metadata, color: 'bg-orange-500' },
    { label: t.textConsistency, score: analysisResult.breakdown.text, color: 'bg-green-500' },
  ] : [
    { label: t.visualAuth, score: 24, color: 'bg-red-500' },
    { label: t.facialAnalysis, score: 12, color: 'bg-red-500' },
    { label: 'Deepfake Score', score: 75, color: 'bg-red-500' },
    { label: t.metadataIntegrity, score: 45, color: 'bg-orange-500' },
    { label: t.textConsistency, score: 85, color: 'bg-green-500' },
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Score Card */}
      <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 relative overflow-hidden group shrink-0">
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${targetScore >= 80 ? 'from-green-500 via-emerald-500 to-green-500' : targetScore >= 50 ? 'from-orange-500 via-yellow-500 to-orange-500' : 'from-red-500 via-orange-500 to-red-500'} bg-[length:200%_100%] animate-[gradient_2s_linear_infinite]`} />
        
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-400 font-medium tracking-wide uppercase text-sm">{t.trustScore}</h3>
          <Fingerprint className="w-4 h-4 text-gray-500" />
        </div>
        
        <div className="flex items-center gap-6">
          {/* Circular Gauge */}
          <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r={radius} stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
              <motion.circle
                cx="64" cy="64" r={radius} stroke="url(#score-gradient)" strokeWidth="6" fill="transparent" strokeLinecap="round"
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{ strokeDasharray: circumference }}
                className="drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]"
              />
              <defs>
                <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={targetScore >= 80 ? '#22c55e' : targetScore >= 50 ? '#f97316' : '#ef4444'} />
                  <stop offset="100%" stopColor={targetScore >= 80 ? '#10b981' : targetScore >= 50 ? '#eab308' : '#f97316'} />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-center">
              <div className="text-4xl font-bold text-white tracking-tighter font-mono">{score}</div>
              <div className="text-[10px] text-gray-500 font-medium uppercase tracking-widest mt-0.5">out of 100</div>
            </div>
          </div>

          {/* Breakdown */}
          <div className="flex-1 space-y-3">
            {breakdowns.map((item, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-400">{item.label}</span>
                  <span className="text-white font-mono">{item.score}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ delay: 0.5 + (i * 0.1), duration: 1 }}
                    className={`h-full ${item.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Tags */}
      <div className="flex flex-wrap gap-2 shrink-0">
        {analysisResult?.riskTags ? (
          analysisResult.riskTags.map((tag, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8 + (i * 0.1) }} className={`px-3 py-1.5 rounded-lg bg-${tag.color}-500/10 border border-${tag.color}-500/20 text-${tag.color}-400 text-xs font-medium flex items-center gap-1.5`}>
              <AlertTriangle className="w-3.5 h-3.5" /> {tag.label[language]}
            </motion.div>
          ))
        ) : (
          <>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8 }} className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-1.5">
              <UserX className="w-3.5 h-3.5" /> Possible Deepfake
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 }} className="px-3 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-medium flex items-center gap-1.5">
              <FileSignature className="w-3.5 h-3.5" /> Signature Risk
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.0 }} className="px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-medium flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Metadata Edited
            </motion.div>
          </>
        )}
      </div>

      {/* Key Findings */}
      <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-5 flex-1 flex flex-col min-h-0">
        <h3 className="text-gray-400 font-medium tracking-wide uppercase text-sm mb-4 shrink-0">{t.forensicFindings}</h3>
        
        <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
          {/* Feature 2: Face Age vs DOB Validator (Mock Only) */}
          {!analysisResult && (
            <motion.div whileHover={{ scale: 1.02, x: 5 }} className="p-3.5 rounded-2xl bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20 cursor-default transition-all">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-red-500/20 shrink-0">
                  <UserX className="w-4 h-4 text-red-400" />
                </div>
                <div className="w-full">
                  <div className="font-semibold text-red-100 mb-1 text-sm">Age Discrepancy Detected</div>
                  <div className="text-xs text-gray-400 leading-relaxed mb-3">
                    Facial geometry heuristics estimate age significantly different from stated DOB.
                  </div>
                  <div className="relative h-8 bg-black/50 rounded-lg border border-white/10 overflow-hidden flex items-center px-2">
                    <div className="absolute left-0 top-0 bottom-0 w-1/3 bg-green-500/20 border-r border-green-500/50" />
                    <div className="absolute left-1/3 top-0 bottom-0 w-2/3 bg-red-500/20" />
                    
                    <div className="relative z-10 flex justify-between w-full text-[10px] font-mono font-bold">
                      <span className="text-green-400">DOB Age: 28</span>
                      <span className="text-red-400">Est. Face Age: 45+</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {analysisResult ? (
            analysisResult.findings.map((finding, i) => (
              <motion.div key={i} whileHover={{ scale: 1.02, x: 5 }} className={`p-3.5 rounded-2xl bg-gradient-to-r ${finding.type === 'danger' ? 'from-red-500/10' : finding.type === 'warning' ? 'from-orange-500/10' : 'from-green-500/10'} to-transparent border ${finding.type === 'danger' ? 'border-red-500/20' : finding.type === 'warning' ? 'border-orange-500/20' : 'border-green-500/20'} cursor-default transition-all`}>
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${finding.type === 'danger' ? 'bg-red-500/20' : finding.type === 'warning' ? 'bg-orange-500/20' : 'bg-green-500/20'} shrink-0`}>
                    <ShieldAlert className={`w-4 h-4 ${finding.type === 'danger' ? 'text-red-400' : finding.type === 'warning' ? 'text-orange-400' : 'text-green-400'}`} />
                  </div>
                  <div>
                    <div className={`font-semibold ${finding.type === 'danger' ? 'text-red-100' : finding.type === 'warning' ? 'text-orange-100' : 'text-green-100'} mb-1 text-sm`}>{finding.text[language]}</div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <>
              <motion.div whileHover={{ scale: 1.02, x: 5 }} className="p-3.5 rounded-2xl bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20 cursor-default transition-all">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-500/20 shrink-0">
                    <UserX className="w-4 h-4 text-red-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-red-100 mb-1 text-sm">AI-Generated Face Detected</div>
                    <div className="text-xs text-gray-400 leading-relaxed">Facial geometry analysis indicates GAN-based synthesis. Asymmetrical pupil reflections and unnatural skin texture blending detected.</div>
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02, x: 5 }} className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-500/10 to-transparent border border-orange-500/20 cursor-default transition-all">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-orange-500/20 shrink-0">
                    <FileSignature className="w-4 h-4 text-orange-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-orange-100 mb-1 text-sm">Signature Forgery Risk</div>
                    <div className="text-xs text-gray-400 leading-relaxed">Vector analysis shows the signature was digitally pasted. Lack of pressure variance indicates it was not naturally drawn.</div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
