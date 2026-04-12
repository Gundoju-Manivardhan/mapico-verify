import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UploadCloud, Network, ShieldCheck, AlertTriangle, FileText, X, CheckCircle2, Loader2 } from 'lucide-react';
import { analyzeMultipleDocuments } from '../lib/api';

interface MultiAnalysisResult {
  consistencyScore: number;
  verdict: string;
  findings: {
    field: string;
    status: 'success' | 'warning' | 'danger';
    details: string;
  }[];
  extractedData: {
    fileName: string;
    name: string;
    dob: string;
    idNumber: string;
  }[];
}

export function MultiDocumentView() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [analysisResult, setAnalysisResult] = useState<MultiAnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...files].slice(0, 5));
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleStartAnalysis = async () => {
    if (selectedFiles.length < 2) {
      alert("Please upload at least 2 documents for cross-verification.");
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeMultipleDocuments(selectedFiles);
      setAnalysisResult(result);
      setShowResults(true);
    } catch (error: any) {
      console.error("Multi-analysis failed:", error);
      alert(`Analysis failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTrySample = () => {
    const mockResult: MultiAnalysisResult = {
      consistencyScore: 91,
      verdict: "Match",
      findings: [
        { field: "Name", status: "success", details: "Name 'John A. Smith' matches across all documents with only minor formatting differences." },
        { field: "DOB", status: "success", details: "Date of birth 14/03/1990 is consistent across all uploaded documents." },
        { field: "Face", status: "success", details: "Biometric face matching shows 94% similarity across photo IDs — likely the same individual." },
        { field: "ID Number", status: "warning", details: "Minor formatting difference in ID numbers (dash vs no-dash variant). Not a mismatch." },
        { field: "Address", status: "success", details: "Residential address on Passport and Driver's License are consistent." }
      ],
      extractedData: [
        { fileName: "sample_passport.jpg", name: "John A. Smith", dob: "14/03/1990", idNumber: "US-123456789" },
        { fileName: "sample_drivers_license.jpg", name: "John Smith", dob: "14/03/1990", idNumber: "DL-987654321" }
      ]
    };
    setAnalysisResult(mockResult);
    setShowResults(true);
  };

  const reset = () => {
    setSelectedFiles([]);
    setShowResults(false);
    setIsAnalyzing(false);
    setAnalysisResult(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-400 border-green-500/20 bg-green-500/10';
      case 'warning': return 'text-orange-400 border-orange-500/20 bg-orange-500/10';
      case 'danger': return 'text-red-400 border-red-500/20 bg-red-500/10';
      default: return 'text-gray-400 border-white/10 bg-white/5';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="flex-1 flex flex-col p-6 max-w-[1600px] mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Network className="w-8 h-8 text-brand-blue" />
          Cross-Document Identity Graph
        </h1>
        <p className="text-gray-400">Upload 2-5 documents for the same person to verify identity consistency.</p>
      </div>

      {!showResults && !isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Upload Area */}
            <div 
              className="border-2 border-dashed border-white/20 rounded-3xl p-10 text-center bg-black/20 hover:bg-black/40 transition-colors cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                multiple 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".pdf,.jpg,.jpeg,.png"
              />
              <UploadCloud className="w-16 h-16 text-brand-blue mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-medium text-white mb-2">Select Documents</h3>
              <p className="text-gray-400 mb-6 text-sm">Upload Passport, License, and ID Card (Max 5)</p>
              <button className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold group-hover:bg-white/20 transition-colors">
                Browse Files
              </button>
            </div>

            {/* Selected Files List */}
            <div className="bg-black/20 border border-white/10 rounded-3xl p-6 flex flex-col">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center justify-between">
                Selected Files
                <span className="text-xs font-mono text-brand-blue bg-brand-blue/10 px-2 py-1 rounded-full">
                  {selectedFiles.length}/5
                </span>
              </h3>
              
              <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                {selectedFiles.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 border border-dashed border-white/5 rounded-2xl">
                    <FileText className="w-8 h-8 mb-2 opacity-20" />
                    <p className="text-sm">No files selected</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {selectedFiles.map((file, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 group"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="p-2 rounded-lg bg-brand-blue/10">
                            <FileText className="w-4 h-4 text-brand-blue" />
                          </div>
                          <div className="truncate">
                            <div className="text-sm text-white truncate font-medium">{file.name}</div>
                            <div className="text-[10px] text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                          className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              <button 
                disabled={selectedFiles.length < 2}
                onClick={handleStartAnalysis}
                className={`mt-6 w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                  selectedFiles.length >= 2 
                    ? 'bg-brand-blue text-black shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:bg-white' 
                    : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/5'
                }`}
              >
                <ShieldCheck className="w-5 h-5" />
                Analyze Consistency
              </button>
              {selectedFiles.length < 2 && selectedFiles.length > 0 && (
                <p className="text-center text-[10px] text-orange-400 mt-2">Add at least one more document to compare</p>
              )}
            </div>
          </div>

          {/* Try Sample */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleTrySample}
              className="px-8 py-4 rounded-xl border border-white/10 bg-white/5 text-white font-medium hover:bg-white/10 hover:border-white/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <FileText className="w-5 h-5 text-gray-400" />
              Try Sample
            </button>
          </div>
        </div>
      )}

      {isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="relative w-32 h-32 mb-8">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-2 border-dashed border-brand-blue rounded-full"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 border-2 border-dashed border-brand-purple rounded-full"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Cross-checking Identity Fields...</h2>
          <p className="text-gray-400 text-center max-w-md">
            Gemini Flash is extracting and comparing data across {selectedFiles.length} documents. 
            This usually takes 5-10 seconds.
          </p>
          
          <div className="mt-8 w-64 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '95%' }}
              transition={{ duration: 15, ease: "easeOut" }}
              className="h-full bg-brand-blue"
            />
          </div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 10 }}
            className="mt-4 text-xs text-orange-400 text-center animate-pulse"
          >
            Large files detected. Finalizing cross-verification graph...
          </motion.p>
        </div>
      )}

      {showResults && analysisResult && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Identity Graph */}
          <div className="lg:col-span-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col">
            <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
              <Network className="w-5 h-5 text-brand-blue" />
              Identity Consistency Graph
            </h3>
            <div className="flex-1 relative bg-gray-900/50 rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center min-h-[400px]">
              {/* SVG Node Graph */}
              <svg className="absolute inset-0 w-full h-full">
                <defs>
                  <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#22c55e" />
                  </marker>
                  <marker id="arrow-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
                  </marker>
                </defs>
                
                {/* Dynamic Edges based on findings */}
                {analysisResult.findings.map((finding, idx) => {
                  const isSuccess = finding.status === 'success';
                  const color = isSuccess ? '#22c55e' : (finding.status === 'warning' ? '#f97316' : '#ef4444');
                  const yOffset = 100 + (idx * 50);
                  
                  return (
                    <g key={idx}>
                      <path 
                        d={`M 200 150 Q 400 ${yOffset} 600 150`} 
                        fill="none" 
                        stroke={color} 
                        strokeWidth="2" 
                        strokeDasharray="5,5" 
                        className="animate-[dash_20s_linear_infinite]" 
                      />
                      <text x="400" y={yOffset - 10} fill={color} fontSize="10" textAnchor="middle" className="font-mono">
                        {finding.field} {isSuccess ? 'Match' : 'Issue'}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Nodes */}
              <div className="absolute top-[120px] left-[150px] w-24 h-24 bg-brand-blue/20 border-2 border-brand-blue rounded-full flex flex-col items-center justify-center shadow-[0_0_30px_rgba(0,229,255,0.3)] text-center p-2">
                <span className="text-white font-bold text-[10px] truncate w-full">{analysisResult.extractedData[0]?.fileName || 'Doc 1'}</span>
                <span className="text-[8px] text-gray-400">Primary Node</span>
              </div>

              <div className="absolute top-[120px] right-[150px] w-24 h-24 bg-brand-purple/20 border-2 border-brand-purple rounded-full flex flex-col items-center justify-center shadow-[0_0_30px_rgba(157,78,221,0.3)] text-center p-2">
                <span className="text-white font-bold text-[10px] truncate w-full">{analysisResult.extractedData[1]?.fileName || 'Doc 2'}</span>
                <span className="text-[8px] text-gray-400">Secondary Node</span>
              </div>

              {analysisResult.extractedData.length > 2 && (
                <div className="absolute bottom-[80px] left-1/2 -translate-x-1/2 w-24 h-24 bg-green-500/20 border-2 border-green-500 rounded-full flex flex-col items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.3)] text-center p-2">
                  <span className="text-white font-bold text-[10px] truncate w-full">{analysisResult.extractedData[2]?.fileName || 'Doc 3'}</span>
                  <span className="text-[8px] text-gray-400">Tertiary Node</span>
                </div>
              )}
            </div>
          </div>

          {/* Results Panel */}
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col">
            <div className="text-center mb-8">
              <h3 className="text-gray-400 font-medium uppercase text-sm mb-2">Identity Consistency Score</h3>
              <div className={`text-5xl font-bold font-mono mb-2 ${getScoreColor(analysisResult.consistencyScore)}`}>
                {analysisResult.consistencyScore}<span className="text-2xl text-gray-500">/100</span>
              </div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm ${
                analysisResult.consistencyScore >= 80 ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                analysisResult.consistencyScore >= 50 ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {analysisResult.consistencyScore >= 80 ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {analysisResult.verdict}
              </div>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <h4 className="text-white font-medium mb-2">AI Forensic Findings</h4>
              
              {analysisResult.findings.map((finding, idx) => (
                <div key={idx} className={`p-3 rounded-xl border ${getStatusColor(finding.status)}`}>
                  <div className="flex items-start gap-3">
                    {finding.status === 'success' ? <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />}
                    <div>
                      <div className="text-sm font-semibold mb-1">{finding.field} Verification</div>
                      <div className="text-xs opacity-80">{finding.details}</div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="mt-6 pt-6 border-t border-white/10">
                <h4 className="text-white font-medium mb-3 text-sm">Extracted Identity Data</h4>
                <div className="space-y-3">
                  {analysisResult.extractedData.map((data, idx) => (
                    <div key={idx} className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <div className="text-[10px] text-brand-blue font-mono mb-1 truncate">{data.fileName}</div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div><span className="text-gray-500">Name:</span> <span className="text-white">{data.name}</span></div>
                        <div><span className="text-gray-500">DOB:</span> <span className="text-white">{data.dob}</span></div>
                        <div className="col-span-2"><span className="text-gray-500">ID:</span> <span className="text-white">{data.idNumber}</span></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={reset}
              className="mt-6 w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Start New Verification
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
