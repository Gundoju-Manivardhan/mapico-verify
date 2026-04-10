import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Camera, Scan, ShieldAlert, ShieldCheck } from 'lucide-react';

interface LiveScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export function LiveScanModal({ isOpen, onClose, onCapture }: LiveScanModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [liveScore, setLiveScore] = useState<number | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  // Simulate live analysis
  useEffect(() => {
    if (!isOpen || !stream) return;

    const interval = setInterval(() => {
      // Simulate a quick analysis pass
      setIsAnalyzing(true);
      setTimeout(() => {
        // Random score between 30 and 95 for demo purposes
        // In a real app, we would capture a frame and send to a lightweight model
        setLiveScore(Math.floor(Math.random() * 65) + 30);
        setIsAnalyzing(false);
      }, 500);
    }, 1500);

    return () => clearInterval(interval);
  }, [isOpen, stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure permissions are granted.");
      onClose();
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "live-scan.jpg", { type: "image/jpeg" });
            onCapture(file);
            onClose();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  if (!isOpen) return null;

  const getScoreColor = (score: number) => {
    if (score > 70) return 'text-green-400 border-green-400/50 bg-green-400/10';
    if (score >= 40) return 'text-orange-400 border-orange-400/50 bg-orange-400/10';
    return 'text-red-400 border-red-400/50 bg-red-400/10';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
      >
        <div className="relative w-full max-w-3xl bg-gray-900 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center gap-2 text-white">
              <Scan className="w-5 h-5 text-brand-blue" />
              <span className="font-medium">Live Document Scan</span>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Camera View */}
          <div className="relative aspect-[4/3] sm:aspect-video bg-black flex items-center justify-center overflow-hidden">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="absolute inset-0 w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Document Guide Overlay */}
            <div className="absolute inset-8 border-2 border-dashed border-white/50 rounded-xl pointer-events-none">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-blue rounded-tl-xl -mt-1 -ml-1" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-blue rounded-tr-xl -mt-1 -mr-1" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-blue rounded-bl-xl -mb-1 -ml-1" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-blue rounded-br-xl -mb-1 -mr-1" />
            </div>

            {/* Pulsing Scan Line */}
            <motion.div 
              animate={{ top: ['10%', '90%', '10%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute left-8 right-8 h-0.5 bg-brand-blue shadow-[0_0_15px_rgba(0,229,255,0.8)] pointer-events-none z-10"
            />

            {/* Live Score Badge */}
            {liveScore !== null && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`absolute top-16 right-4 px-4 py-2 rounded-full border backdrop-blur-md flex items-center gap-2 font-mono font-bold ${getScoreColor(liveScore)}`}
              >
                {liveScore > 70 ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                {liveScore} / 100
              </motion.div>
            )}

            {/* Status Text */}
            <div className="absolute bottom-8 left-0 right-0 text-center z-20">
              <span className="px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-white/80 text-sm border border-white/10">
                {isAnalyzing ? 'Analyzing frame...' : 'Align document within frame'}
              </span>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="p-6 bg-gray-900 border-t border-white/5 flex justify-center">
            <button 
              onClick={handleCapture}
              className="px-8 py-4 rounded-xl bg-brand-blue text-black font-bold hover:bg-brand-blue/90 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.3)]"
            >
              <Camera className="w-5 h-5" />
              Capture & Full Analysis
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
