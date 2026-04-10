import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, ShieldAlert, Activity, Crosshair, FileWarning } from 'lucide-react';

interface ThreatEvent {
  id: string;
  country: string;
  document: string;
  type: string;
  time: string;
  x: number;
  y: number;
}

export function ThreatIntelligenceView() {
  const [events, setEvents] = useState<ThreatEvent[]>([]);
  
  const countries = [
    { name: 'Germany', x: 52, y: 30, docs: ['Schengen Visa', 'National ID', 'Passport'] },
    { name: 'India', x: 70, y: 45, docs: ['PAN Card', 'Aadhaar', 'Driving License'] },
    { name: 'USA', x: 20, y: 35, docs: ['Driver License', 'SSN Card', 'Passport'] },
    { name: 'Brazil', x: 30, y: 65, docs: ['RG Card', 'Passport', 'Voter ID'] },
    { name: 'Nigeria', x: 50, y: 55, docs: ['National ID', 'Passport'] },
    { name: 'UK', x: 48, y: 28, docs: ['BRP Card', 'Passport', 'Driving License'] },
    { name: 'Australia', x: 85, y: 75, docs: ['Medicare Card', 'Driver License'] },
  ];

  const fraudTypes = ['Deepfake Face Swap', 'Metadata Injection', 'Signature Clone', 'Template Forgery', 'MRZ Tampering'];

  useEffect(() => {
    // Initial events
    const initialEvents = Array.from({ length: 5 }).map((_, i) => generateEvent(i.toString()));
    setEvents(initialEvents);

    // Live feed simulation
    const interval = setInterval(() => {
      setEvents(prev => {
        const newEvent = generateEvent(Date.now().toString());
        return [newEvent, ...prev].slice(0, 10); // Keep last 10
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const generateEvent = (id: string): ThreatEvent => {
    const country = countries[Math.floor(Math.random() * countries.length)];
    const doc = country.docs[Math.floor(Math.random() * country.docs.length)];
    const type = fraudTypes[Math.floor(Math.random() * fraudTypes.length)];
    
    // Add some random jitter to coordinates
    const jitterX = (Math.random() - 0.5) * 4;
    const jitterY = (Math.random() - 0.5) * 4;

    return {
      id,
      country: country.name,
      document: doc,
      type,
      time: 'Just now',
      x: country.x + jitterX,
      y: country.y + jitterY
    };
  };

  return (
    <div className="flex-1 flex flex-col p-6 max-w-[1800px] mx-auto w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Globe className="w-8 h-8 text-brand-blue" />
            Global Threat Intelligence
          </h1>
          <p className="text-gray-400">Real-time monitoring of document fraud attempts worldwide.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium animate-pulse">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          LIVE SOC FEED
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Scans Today', value: '142,853', icon: Activity, color: 'text-brand-blue' },
          { label: 'Fraud Detected', value: '12,405', icon: ShieldAlert, color: 'text-red-400' },
          { label: 'Most Targeted', value: 'US Driver License', icon: FileWarning, color: 'text-orange-400' },
          { label: 'Hottest Technique', value: 'GAN Face Swap', icon: Crosshair, color: 'text-brand-purple' },
        ].map((stat, i) => (
          <div key={i} className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-4">
            <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm text-gray-400 mb-1">{stat.label}</div>
              <div className="text-xl font-bold text-white">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* World Map */}
        <div className="lg:col-span-2 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col">
          <h3 className="text-lg font-medium text-white mb-4 shrink-0">Live Attack Map</h3>
          <div className="flex-1 relative bg-[#0a192f] rounded-2xl border border-white/5 overflow-hidden">
            {/* Simple SVG World Map Background */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-20" preserveAspectRatio="none">
              <path d="M 10 20 Q 30 10 50 20 T 90 20 L 90 80 Q 70 90 50 80 T 10 80 Z" fill="none" stroke="#00e5ff" strokeWidth="0.5" />
              <path d="M 20 30 Q 40 20 60 30 T 80 30 L 80 70 Q 60 80 40 70 T 20 70 Z" fill="none" stroke="#00e5ff" strokeWidth="0.5" />
              {/* Grid lines */}
              {Array.from({length: 10}).map((_, i) => (
                <line key={`h${i}`} x1="0" y1={i*10} x2="100" y2={i*10} stroke="#00e5ff" strokeWidth="0.1" />
              ))}
              {Array.from({length: 10}).map((_, i) => (
                <line key={`v${i}`} x1={i*10} y1="0" x2={i*10} y2="100" stroke="#00e5ff" strokeWidth="0.1" />
              ))}
            </svg>

            {/* Pulsing Dots */}
            <AnimatePresence>
              {events.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: [1, 2, 3], opacity: [1, 0.5, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 3, ease: "easeOut" }}
                  className="absolute w-4 h-4 bg-red-500 rounded-full -ml-2 -mt-2"
                  style={{ left: `${event.x}%`, top: `${event.y}%` }}
                />
              ))}
            </AnimatePresence>
            
            {/* Static Dots for recent events */}
            {events.slice(0, 5).map((event) => (
              <div
                key={`static-${event.id}`}
                className="absolute w-2 h-2 bg-red-500 rounded-full -ml-1 -mt-1 shadow-[0_0_10px_rgba(239,68,68,1)]"
                style={{ left: `${event.x}%`, top: `${event.y}%` }}
              />
            ))}
          </div>
        </div>

        {/* Live Feed */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col min-h-0">
          <h3 className="text-lg font-medium text-white mb-4 shrink-0">Incident Feed</h3>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
            <AnimatePresence initial={false}>
              {events.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: 20, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  className="p-3 rounded-xl bg-red-500/10 border border-red-500/20"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                    <div>
                      <div className="text-sm text-red-100 font-medium mb-1">
                        Fake {event.document} detected
                      </div>
                      <div className="text-xs text-gray-400 mb-1">
                        <span className="text-white">{event.country}</span> • {event.type}
                      </div>
                      <div className="text-[10px] text-gray-500 font-mono">
                        {event.time} • ID: {event.id.slice(-6)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
