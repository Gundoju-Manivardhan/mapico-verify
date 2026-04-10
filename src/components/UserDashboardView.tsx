import React from 'react';
import { motion } from 'motion/react';
import { Download, ShieldCheck, ShieldAlert, AlertTriangle, Zap, Activity, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function UserDashboardView() {
  const { user, plan, scansUsed, scanHistory, upgradeToPro } = useAuth();

  const scanLimit = plan === 'free' ? 10 : plan === 'pro' ? 2000 : Infinity;
  const usagePercentage = plan === 'enterprise' ? 0 : (scansUsed / scanLimit) * 100;
  
  const usageColor = usagePercentage > 90 ? 'text-red-500' : usagePercentage > 70 ? 'text-orange-500' : 'text-green-500';
  const usageBg = usagePercentage > 90 ? 'bg-red-500' : usagePercentage > 70 ? 'bg-orange-500' : 'bg-green-500';

  const fraudDetected = scanHistory.filter(s => s.trustScore < 40).length;
  const avgScore = scanHistory.length > 0 
    ? Math.round(scanHistory.reduce((acc, s) => acc + s.trustScore, 0) / scanHistory.length)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {plan === 'free' && (
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Upgrade to Pro</h3>
            <p className="text-orange-200">
              You're using {scansUsed} of 10 free scans. Unlock unlimited scans + API access for ₹4,000/month.
            </p>
          </div>
          <button 
            onClick={() => { upgradeToPro(); alert("Upgraded to Pro! 🎉"); }}
            className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            Upgrade to Pro
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-gray-400">Current Plan:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${
            plan === 'pro' ? 'bg-brand-blue/20 text-brand-blue border border-brand-blue/30' :
            plan === 'enterprise' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
            'bg-gray-500/20 text-gray-400 border border-gray-500/30'
          }`}>
            {plan}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Usage Card */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-gray-400 font-medium uppercase text-sm mb-4">Scans Used</h3>
          <div className="relative w-32 h-32 flex items-center justify-center mb-2">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
              <circle
                cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 56}
                strokeDashoffset={(2 * Math.PI * 56) - ((usagePercentage / 100) * (2 * Math.PI * 56))}
                className={`${usageColor} transition-all duration-1000`}
              />
            </svg>
            <div className="text-center">
              <div className="text-2xl font-bold text-white font-mono">{scansUsed}</div>
              <div className="text-xs text-gray-500">/ {plan === 'enterprise' ? '∞' : scanLimit}</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/20 rounded-lg"><Activity className="w-5 h-5 text-blue-400" /></div>
              <h3 className="text-gray-400 font-medium">Total Scans</h3>
            </div>
            <div className="text-4xl font-bold text-white font-mono">{scanHistory.length}</div>
            <p className="text-sm text-gray-500 mt-1">This month</p>
          </div>
          
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-500/20 rounded-lg"><ShieldAlert className="w-5 h-5 text-red-400" /></div>
              <h3 className="text-gray-400 font-medium">Fraud Detected</h3>
            </div>
            <div className="text-4xl font-bold text-white font-mono">{fraudDetected}</div>
            <p className="text-sm text-gray-500 mt-1">Suspicious documents</p>
          </div>

          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-500/20 rounded-lg"><ShieldCheck className="w-5 h-5 text-green-400" /></div>
              <h3 className="text-gray-400 font-medium">Avg Trust Score</h3>
            </div>
            <div className="text-4xl font-bold text-white font-mono">{avgScore}</div>
            <p className="text-sm text-gray-500 mt-1">Across all scans</p>
          </div>
        </div>
      </div>

      {/* Scan History Table */}
      <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h3 className="text-xl font-bold text-white">Recent Scans</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Document Type</th>
                <th className="p-4 font-medium">Trust Score</th>
                <th className="p-4 font-medium">Verdict</th>
                <th className="p-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {scanHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    No scans yet. Upload a document to get started.
                  </td>
                </tr>
              ) : (
                scanHistory.map((scan) => (
                  <tr key={scan.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-4 text-gray-300">
                      {new Date(scan.date).toLocaleDateString()} {new Date(scan.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                    <td className="p-4 text-white font-medium flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      {scan.documentType}
                    </td>
                    <td className="p-4">
                      <div className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-sm font-bold font-mono ${
                        scan.trustScore >= 70 ? 'bg-green-500/20 text-green-400' :
                        scan.trustScore >= 40 ? 'bg-orange-500/20 text-orange-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {scan.trustScore}/100
                      </div>
                    </td>
                    <td className="p-4">
                      <div className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                        scan.verdict === 'GENUINE' ? 'text-green-400' :
                        scan.verdict === 'SUSPICIOUS' ? 'text-orange-400' :
                        'text-red-400'
                      }`}>
                        {scan.verdict === 'GENUINE' ? <ShieldCheck className="w-4 h-4" /> :
                         scan.verdict === 'SUSPICIOUS' ? <AlertTriangle className="w-4 h-4" /> :
                         <ShieldAlert className="w-4 h-4" />}
                        {scan.verdict}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => alert('Downloading report...')}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors" 
                        title="Download Report"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
