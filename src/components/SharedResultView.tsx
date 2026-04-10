import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export function SharedResultView() {
  // Simulated data for the shared view
  const trustScore = 85;
  const documentType = "Aadhaar Card";
  const verdict = "GENUINE";
  const findings = [
    { type: 'success', text: 'Facial geometry matches reference ID' },
    { type: 'success', text: 'No digital tampering detected in metadata' },
    { type: 'warning', text: 'Slight compression artifacts, likely from WhatsApp' }
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-blue/20 mb-4">
            <ShieldCheck className="w-8 h-8 text-brand-blue" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Verification Result</h1>
          <p className="text-gray-400">This document was securely verified by Mapico Verify.</p>
        </div>

        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8 pb-8 border-b border-white/10">
            <div className="text-center md:text-left">
              <h3 className="text-gray-400 font-medium uppercase text-sm mb-1">Document Type</h3>
              <div className="text-2xl font-bold text-white mb-4">{documentType}</div>
              
              <h3 className="text-gray-400 font-medium uppercase text-sm mb-1">Verdict</h3>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-bold ${
                verdict === 'GENUINE' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                verdict === 'SUSPICIOUS' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {verdict === 'GENUINE' ? <ShieldCheck className="w-5 h-5" /> :
                 verdict === 'SUSPICIOUS' ? <AlertTriangle className="w-5 h-5" /> :
                 <ShieldAlert className="w-5 h-5" />}
                {verdict}
              </div>
            </div>

            <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                <motion.circle
                  cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeLinecap="round"
                  initial={{ strokeDashoffset: 2 * Math.PI * 70 }}
                  animate={{ strokeDashoffset: (2 * Math.PI * 70) - ((trustScore / 100) * (2 * Math.PI * 70)) }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  style={{ strokeDasharray: 2 * Math.PI * 70 }}
                  className={trustScore >= 70 ? 'text-green-500' : trustScore >= 40 ? 'text-orange-500' : 'text-red-500'}
                />
              </svg>
              <div className="text-center">
                <div className="text-5xl font-bold text-white tracking-tighter font-mono">{trustScore}</div>
                <div className="text-xs text-gray-500 font-medium uppercase tracking-widest mt-1">Trust Score</div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-gray-400 font-medium uppercase text-sm mb-4">Key Findings</h3>
            <ul className="space-y-3">
              {findings.map((finding, i) => (
                <li key={i} className="flex items-start gap-3">
                  {finding.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" /> :
                   finding.type === 'warning' ? <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0" /> :
                   <XCircle className="w-5 h-5 text-red-500 shrink-0" />}
                  <span className="text-gray-300">{finding.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="text-center">
          <p className="text-gray-500 text-sm mb-4">Verified by Mapico Verify AI Forensics</p>
          <button 
            onClick={() => alert('Redirecting to sign up...')}
            className="px-6 py-3 rounded-xl bg-brand-blue text-black font-bold hover:bg-white transition-colors shadow-[0_0_20px_rgba(0,229,255,0.2)]"
          >
            Try Mapico Free
          </button>
        </div>
      </div>
    </div>
  );
}
