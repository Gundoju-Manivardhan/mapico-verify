import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, Download, Search, AlertTriangle, ShieldAlert, UserX, Layers } from 'lucide-react';

interface DocumentViewerProps {
  file?: File | null;
  analysisResult?: any;
}

export function DocumentViewer({ file, analysisResult }: DocumentViewerProps) {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setFileUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  const isImage = file?.type.startsWith('image/');
  const isPdf = file?.type === 'application/pdf';

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl flex flex-col h-full overflow-hidden relative group">
      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-blue/20 rounded-lg">
            <Search className="w-4 h-4 text-brand-blue" />
          </div>
          <div className="font-mono text-sm text-gray-200 truncate max-w-[200px]">
            {file ? file.name : 'passport_scan_01.jpg'}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              showHeatmap ? 'bg-brand-purple text-white' : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            <Layers className="w-4 h-4" />
            {showHeatmap ? 'Hide Heatmap' : 'Show Heatmap'}
          </button>
          <div className="w-px h-4 bg-white/20" />
          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white">
            <Download className="w-4 h-4" />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Viewer Area */}
      <div className="flex-1 p-8 flex items-center justify-center bg-[#050505] relative overflow-hidden">
        
        {/* Animated Scan Line */}
        <motion.div
          initial={{ top: '-20%' }}
          animate={{ top: '120%' }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 right-0 h-32 bg-gradient-to-b from-transparent via-brand-blue/10 to-brand-blue/30 z-50 pointer-events-none"
          style={{ borderBottom: '2px solid rgba(0, 229, 255, 0.8)', boxShadow: '0 10px 30px rgba(0,229,255,0.2)' }}
        />

        {fileUrl ? (
          <div className="w-full h-full max-h-[600px] bg-white/5 rounded-xl shadow-2xl relative transition-transform duration-500 group-hover:scale-[1.02] overflow-hidden border border-white/10 flex items-center justify-center p-4">
            <AnimatePresence>
              {showHeatmap && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-30 pointer-events-none mix-blend-screen"
                  style={{
                    background: 'radial-gradient(circle at 50% 50%, rgba(255,0,0,0.4) 0%, rgba(255,165,0,0.2) 40%, rgba(0,0,0,0) 70%)'
                  }}
                />
              )}
            </AnimatePresence>
            
            {isImage && (
              <div className="relative inline-block max-w-full max-h-full">
                <img src={fileUrl} alt="Uploaded document" className="max-w-full max-h-[500px] object-contain z-10 block rounded-lg" />
                
                {/* Simulated AI Detection Overlays for Uploaded Image */}
                {analysisResult && analysisResult.trustScore < 70 && (
                  <>
                    {/* Simulated Face Detection Box */}
                    <motion.div 
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 1.5 }}
                      className="absolute top-[35%] left-[5%] w-[22%] h-[35%] border-2 border-red-500 bg-red-500/10 rounded-lg pointer-events-none z-20"
                    >
                      <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-red-500" />
                      <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-red-500" />
                      <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-red-500" />
                      <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-red-500" />
                      
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.8, type: "spring" }}
                        className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-40 flex items-center gap-1"
                      >
                        <UserX className="w-3 h-3" />
                        AI GENERATED FACE
                      </motion.div>
                    </motion.div>

                    {/* Simulated Signature/Data Detection Box */}
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 2.5 }}
                      className="absolute bottom-[20%] right-[5%] w-[40%] h-[15%] border-2 border-orange-500 bg-orange-500/10 rounded-lg pointer-events-none z-20"
                    >
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 2.8, type: "spring" }}
                        className="absolute right-2 top-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-40 flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3 h-3" />
                        DIGITALLY PASTED
                      </motion.div>
                    </motion.div>
                  </>
                )}
                
                {analysisResult && analysisResult.trustScore >= 70 && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    className="absolute inset-4 border-2 border-green-500/50 bg-green-500/5 rounded-lg pointer-events-none z-20"
                  >
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.8, type: "spring" }}
                      className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-40 flex items-center gap-1"
                    >
                      <ShieldAlert className="w-3 h-3" />
                      DOCUMENT VERIFIED
                    </motion.div>
                  </motion.div>
                )}
              </div>
            )}
            {isPdf && <object data={fileUrl} type="application/pdf" className="w-full h-full z-10" />}
            {!isImage && !isPdf && <div className="text-gray-400 z-10">Preview not available for this file type.</div>}
          </div>
        ) : (
        /* Mock Document (ID Card / Passport) */
        <div className="w-full max-w-[500px] aspect-[1.58/1] bg-[#fdfdfd] rounded-xl shadow-2xl relative transition-transform duration-500 group-hover:scale-[1.02] overflow-hidden border border-gray-300">
          
          {/* Heatmap Overlay */}
          <AnimatePresence>
            {showHeatmap && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 pointer-events-none mix-blend-multiply"
                style={{
                  background: 'radial-gradient(circle at 20% 40%, rgba(255,0,0,0.6) 0%, rgba(255,0,0,0) 30%), radial-gradient(circle at 70% 80%, rgba(255,165,0,0.5) 0%, rgba(255,165,0,0) 20%)'
                }}
              />
            )}
          </AnimatePresence>

          {/* Passport Header */}
          <div className="bg-blue-900 text-white py-2 px-6 flex justify-between items-center">
            <div className="font-serif tracking-widest text-sm">PASSPORT</div>
            <div className="font-mono text-xs opacity-80">P&lt;USA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
          </div>

          <div className="p-6 flex gap-6">
            {/* Photo Section (Deepfake) */}
            <div className="relative shrink-0">
              <div className="w-32 h-40 bg-gray-200 rounded border-2 border-gray-300 overflow-hidden relative">
                {/* Mock Face */}
                <div className="absolute inset-0 bg-gradient-to-b from-gray-300 to-gray-400 flex items-center justify-center">
                  <div className="w-16 h-20 bg-gray-500 rounded-full blur-sm opacity-50" />
                </div>
              </div>

              {/* Deepfake Highlight */}
              <motion.div 
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.5 }}
                className="absolute -inset-2 border-2 border-red-500 bg-red-500/10 rounded-lg pointer-events-none z-20"
              >
                <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-red-500" />
                <div className="absolute -top-1 -right-1 w-2 h-2 border-t-2 border-r-2 border-red-500" />
                <div className="absolute -bottom-1 -left-1 w-2 h-2 border-b-2 border-l-2 border-red-500" />
                <div className="absolute -bottom-1 -right-1 w-2 h-2 border-b-2 border-r-2 border-red-500" />
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, type: "spring" }}
                className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-40 flex items-center gap-1"
              >
                <UserX className="w-3 h-3" />
                AI GENERATED FACE
              </motion.div>
            </div>

            {/* Details Section */}
            <div className="flex-1 space-y-3">
              <div>
                <div className="text-[10px] text-gray-500 uppercase">Surname</div>
                <div className="font-bold text-gray-900">SMITH</div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500 uppercase">Given Names</div>
                <div className="font-bold text-gray-900">ALEXANDER JAMES</div>
              </div>
              <div className="flex gap-8">
                <div>
                  <div className="text-[10px] text-gray-500 uppercase">Nationality</div>
                  <div className="font-bold text-gray-900">USA</div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase">Date of Birth</div>
                  <div className="font-bold text-gray-900 font-mono">14 MAY 1985</div>
                </div>
              </div>

              {/* Signature Section (Tampered) */}
              <div className="relative mt-4 pt-4 border-t border-gray-200">
                <div className="text-[10px] text-gray-500 uppercase mb-1">Signature</div>
                <div className="font-['Brush_Script_MT',cursive] text-2xl text-blue-900/80 -rotate-2">
                  Alexander J. Smith
                </div>

                {/* Signature Highlight */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.5 }}
                  className="absolute -inset-2 border-2 border-orange-500 bg-orange-500/10 rounded-lg pointer-events-none z-20"
                />
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 2.8, type: "spring" }}
                  className="absolute right-0 top-6 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap z-40 flex items-center gap-1"
                >
                  <ShieldAlert className="w-3 h-3" />
                  DIGITALLY PASTED
                </motion.div>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
