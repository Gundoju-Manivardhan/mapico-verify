import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, UploadCloud, Camera, Play, Square, ShieldAlert, ShieldCheck, Activity, Mic, Eye } from 'lucide-react';

import { analyzeVideo } from '../lib/api';

export function VideoKYCView() {
  const [isRecording, setIsRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setVideoBlob(file);
    }
  };

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Your browser does not support camera access.");
      }

      console.log("Requesting camera access...");
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720, facingMode: 'user' }, 
        audio: true 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch (playErr) {
          console.error("Video play failed:", playErr);
        }
      }
      
      // Check supported MIME types
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') 
        ? 'video/webm;codecs=vp9' 
        : MediaRecorder.isTypeSupported('video/webm') 
          ? 'video/webm' 
          : 'video/mp4';
          
      console.log("Using MIME type:", mimeType);
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setVideoBlob(blob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => {
          track.stop();
          console.log(`Stopped track: ${track.kind}`);
        });
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing media devices:", err);
      let message = "Could not access camera or microphone.";
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') message = "Camera permission denied. Please allow camera access in your browser settings.";
        if (err.name === 'NotFoundError') message = "No camera or microphone found on this device.";
        if (err.name === 'SecurityError') message = "Camera access is blocked by your browser security settings (likely due to iframe restrictions). Try opening the app in a new tab.";
      }
      alert(message);
      
      // Fallback: Offer simulation if camera fails
      if (confirm("Would you like to use a sample video for demonstration instead?")) {
        const sampleUrl = "https://assets.mixkit.co/videos/preview/mixkit-man-looking-at-his-smartphone-in-the-dark-34441-large.mp4";
        setVideoUrl(sampleUrl);
        // Fetch the video and create a blob for analysis
        fetch(sampleUrl)
          .then(res => res.blob())
          .then(blob => setVideoBlob(blob))
          .catch(e => console.error("Failed to load sample video blob:", e));
      }
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup stream on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const startAnalysis = async () => {
    if (!videoBlob) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzeVideo(videoBlob);
      setAnalysisResult(result);
      setShowResults(true);
    } catch (error: any) {
      console.error("Video analysis failed:", error);
      alert(`Analysis failed: ${error.message || 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setVideoUrl(null);
    setVideoBlob(null);
    setShowResults(false);
    setIsAnalyzing(false);
    setAnalysisResult(null);
  };

  const handleTrySample = () => {
    const sampleUrl = "https://assets.mixkit.co/videos/preview/mixkit-man-looking-at-his-smartphone-in-the-dark-34441-large.mp4";
    setVideoUrl(sampleUrl);
    const mockResult = {
      trustScore: 87,
      verdict: "Authentic",
      metrics: [
        { label: "Face Liveness", score: 92 },
        { label: "Audio Deepfake", score: 88 },
        { label: "Lip Sync Consistency", score: 85 },
        { label: "ID Match", score: 82 }
      ],
      findings: [
        { status: "success", details: "Natural eye blinking patterns detected with consistent micro-expressions throughout the recording." },
        { status: "success", details: "Audio analysis shows no signs of AI voice synthesis or deepfake manipulation." },
        { status: "success", details: "Lip movement is synchronized with audio track within acceptable thresholds." },
        { status: "warning", details: "Minor compression artifacts detected, but consistent with standard video encoding — not indicative of tampering." }
      ]
    };
    setAnalysisResult(mockResult);
    setShowResults(true);
  };

  return (
    <div className="flex-1 flex flex-col p-6 max-w-[1600px] mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Video className="w-8 h-8 text-brand-blue" />
          Deepfake Video KYC Detector
        </h1>
        <p className="text-gray-400">Analyze video selfies for liveness, deepfakes, and identity matching.</p>
      </div>

      {!videoUrl && !isRecording && (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
            {/* Upload Option */}
            <div className="border-2 border-dashed border-white/20 rounded-3xl p-12 text-center bg-black/20 hover:bg-black/40 transition-colors relative group">
              <input 
                type="file" 
                accept="video/*" 
                onChange={handleUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              <UploadCloud className="w-16 h-16 text-brand-blue mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-medium text-white mb-2">Upload Video</h3>
              <p className="text-gray-400 mb-6">MP4, WebM, or MOV (3-10 seconds)</p>
              <button className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold group-hover:bg-white/20 transition-colors pointer-events-none">
                Browse Files
              </button>
            </div>

            {/* Record Option */}
            <div 
              onClick={startRecording}
              className="border-2 border-dashed border-white/20 rounded-3xl p-12 text-center bg-black/20 hover:bg-black/40 transition-colors cursor-pointer group"
            >
              <Camera className="w-16 h-16 text-brand-purple mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-medium text-white mb-2">Record Live</h3>
              <p className="text-gray-400 mb-6">Use your webcam to record a short video</p>
              <button className="px-6 py-3 rounded-xl bg-brand-purple text-white font-semibold group-hover:bg-brand-purple/80 transition-colors pointer-events-none">
                Start Camera
              </button>
            </div>
          </div>

          {/* Try Sample */}
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleTrySample}
              className="px-8 py-4 rounded-xl border border-white/10 bg-white/5 text-white font-medium hover:bg-white/10 hover:border-white/20 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5 text-gray-400" />
              Try Sample
            </button>
          </div>
        </div>
      )}

      {(isRecording || (videoUrl && !showResults)) && (
        <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
          <div className="relative w-full aspect-video bg-black rounded-3xl overflow-hidden border border-white/10 shadow-2xl mb-8">
            {isRecording ? (
              <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            ) : (
              <video src={videoUrl!} controls={!isAnalyzing} autoPlay loop className="w-full h-full object-cover" />
            )}

            {/* Scanning Overlay */}
            {isAnalyzing && (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-30 mix-blend-overlay" />
                <motion.div 
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-1 bg-brand-blue shadow-[0_0_20px_rgba(0,229,255,1)] z-10"
                />
                {/* Face Tracking Box Simulation */}
                <motion.div 
                  animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute top-1/4 left-1/3 right-1/3 bottom-1/4 border-2 border-brand-blue rounded-xl"
                >
                  <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-brand-blue" />
                  <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-brand-blue" />
                  <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-brand-blue" />
                  <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-brand-blue" />
                </motion.div>
              </div>
            )}

            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/50 backdrop-blur-md">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-100 text-sm font-medium font-mono">REC</span>
              </div>
            )}
          </div>

          <div className="flex gap-4">
            {isRecording ? (
              <button 
                onClick={stopRecording}
                className="px-8 py-4 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <Square className="w-5 h-5 fill-current" />
                Stop Recording
              </button>
            ) : !isAnalyzing ? (
              <>
                <button 
                  onClick={reset}
                  className="px-8 py-4 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/20 transition-colors"
                >
                  Retake
                </button>
                <button 
                  onClick={startAnalysis}
                  className="px-8 py-4 rounded-xl bg-brand-blue text-black font-bold hover:bg-white transition-colors flex items-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.3)]"
                >
                  <Activity className="w-5 h-5" />
                  Analyze Video
                </button>
              </>
            ) : (
              <div className="text-brand-blue animate-pulse font-mono flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
                Running forensic video analysis...
              </div>
            )}
          </div>
        </div>
      )}

      {showResults && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Video Player */}
          <div className="lg:col-span-5 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col">
            <h3 className="text-lg font-medium text-white mb-4">Source Video</h3>
            <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/5 mb-4">
              <video src={videoUrl!} controls className="w-full h-full object-cover" />
            </div>
            <button 
              onClick={reset}
              className="mt-auto w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white transition-colors"
            >
              Analyze Another Video
            </button>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-7 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-gray-400 font-medium uppercase text-sm mb-1">Video Trust Score</h3>
                <div className={`text-4xl font-bold font-mono ${analysisResult?.trustScore >= 80 ? 'text-green-500' : analysisResult?.trustScore >= 50 ? 'text-orange-500' : 'text-red-500'}`}>
                  {analysisResult?.trustScore || 0}<span className="text-xl text-gray-500">/100</span>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 ${
                analysisResult?.trustScore >= 80 ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                analysisResult?.trustScore >= 50 ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' : 
                'bg-red-500/10 border-red-500/20 text-red-400'
              }`}>
                {analysisResult?.trustScore >= 80 ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                <span className="font-bold">{analysisResult?.verdict || 'Analysis Complete'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {analysisResult?.metrics?.map((metric: any, i: number) => {
                const colorClass = metric.score >= 80 ? 'text-green-500' : metric.score >= 50 ? 'text-orange-500' : 'text-red-500';
                const bgClass = metric.score >= 80 ? 'bg-green-500' : metric.score >= 50 ? 'bg-orange-500' : 'bg-red-500';
                const Icon = metric.label.includes('Face') ? Eye : metric.label.includes('Audio') ? Mic : metric.label.includes('ID') ? ShieldCheck : Activity;
                
                return (
                  <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-gray-300">
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{metric.label}</span>
                      </div>
                      <span className={`font-mono font-bold ${colorClass}`}>{metric.score}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.score}%` }}
                        transition={{ duration: 1, delay: i * 0.1 }}
                        className={`h-full ${bgClass} rounded-full`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`flex-1 rounded-2xl border p-5 ${
              analysisResult?.trustScore >= 80 ? 'bg-green-500/5 border-green-500/10' : 
              analysisResult?.trustScore >= 50 ? 'bg-orange-500/5 border-orange-500/10' : 
              'bg-red-500/5 border-red-500/10'
            }`}>
              <h4 className={`font-semibold mb-3 flex items-center gap-2 ${
                analysisResult?.trustScore >= 80 ? 'text-green-400' : 
                analysisResult?.trustScore >= 50 ? 'text-orange-400' : 
                'text-red-400'
              }`}>
                {analysisResult?.trustScore >= 80 ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                Forensic Analysis Report
              </h4>
              <ul className="space-y-3 text-sm text-gray-300">
                {analysisResult?.findings?.map((finding: any, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className={`mt-0.5 ${
                      finding.status === 'success' ? 'text-green-500' : 
                      finding.status === 'warning' ? 'text-orange-500' : 
                      'text-red-500'
                    }`}>•</span>
                    <span>{finding.details}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
