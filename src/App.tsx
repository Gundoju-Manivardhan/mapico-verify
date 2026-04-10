import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { UploadView } from './components/UploadView';
import { ProcessingView } from './components/ProcessingView';
import { DashboardView } from './components/DashboardView';
import { MultiDocumentView } from './components/MultiDocumentView';
import { ThreatIntelligenceView } from './components/ThreatIntelligenceView';
import { VideoKYCView } from './components/VideoKYCView';
import { UserDashboardView } from './components/UserDashboardView';
import { PricingView } from './components/PricingView';
import { ApiDocsView } from './components/ApiDocsView';
import { SharedResultView } from './components/SharedResultView';
import { ShieldCheck, Activity, Menu, X, ChevronDown, LogOut } from 'lucide-react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { LanguageSelector } from './components/LanguageSelector';
import { useTranslation } from './translations';
import { analyzeDocument } from './lib/api';
import { AnalysisResult } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { PaywallModal } from './components/PaywallModal';

export type AppState = 'upload' | 'processing' | 'dashboard';
export type Page = 'single' | 'multi' | 'threat' | 'video' | 'user-dashboard' | 'pricing' | 'api-docs' | 'shared-result';

function AppContent() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [currentPage, setCurrentPage] = useState<Page>('single');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newAnalysisOpen, setNewAnalysisOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallFeature, setPaywallFeature] = useState('');
  const [paywallLimitReached, setPaywallLimitReached] = useState(false);
  
  const { language } = useLanguage();
  const t = useTranslation(language);
  const { user, plan, logout, incrementScans, scansUsed, downgradeToFree } = useAuth();

  // Check URL for shared link
  useEffect(() => {
    if (window.location.pathname.startsWith('/r/')) {
      setCurrentPage('shared-result');
    }
  }, []);

  const handleUpload = async (file?: File) => {
    if (!user) {
      setAuthMessage("Create a free account to analyze documents — it's free, 10 scans/month");
      setAuthModalOpen(true);
      return;
    }

    if (plan === 'free' && scansUsed >= 10) {
      setPaywallLimitReached(true);
      setPaywallFeature('Scan Limit');
      setPaywallOpen(true);
      return;
    }

    if (plan === 'free' && scansUsed === 9) {
      // Show warning toast for 10th scan
      alert("This is your last free scan this month. Upgrade to Pro for unlimited scans.");
    }

    if (file) setUploadedFile(file);
    setAppState('processing');
    
    if (file) {
      try {
        const result = await analyzeDocument(file);
        setAnalysisResult(result);
        incrementScans({
          documentType: result.documentType.en || 'Unknown',
          trustScore: result.trustScore,
          verdict: result.trustScore >= 70 ? 'GENUINE' : result.trustScore >= 40 ? 'SUSPICIOUS' : 'FRAUD'
        });
        setAppState('dashboard');
      } catch (error: any) {
        console.error("Analysis failed:", error);
        alert(`Analysis failed: ${error.message || 'Unknown error'}.`);
        setAppState('upload');
      }
    } else {
      // Mock flow
      setTimeout(() => {
        const isForged = Math.random() > 0.5;
        const mockResult: AnalysisResult = {
          trustScore: isForged ? 28 : 88,
          documentType: { en: 'US Passport', hi: 'यूएस पासपोर्ट', te: 'యుఎస్ పాస్‌పోర్ట్', ta: 'அமெரிக்க பாஸ்போர்ட்' },
          findings: isForged ? [
            { text: { en: 'AI-Generated Face Detected', hi: 'AI-जनरेटेड चेहरा पाया गया', te: 'AI-జనరేటెడ్ ముఖం కనుగొనబడింది', ta: 'AI-உருவாக்கிய முகம் கண்டறியப்பட்டது' }, type: 'danger' },
            { text: { en: 'Signature Forgery Risk', hi: 'हस्ताक्षर जालसाजी जोखिम', te: 'సంతకం ఫోర్జరీ ప్రమాదం', ta: 'கையெழுத்து மோசடி அபாயம்' }, type: 'warning' }
          ] : [
            { text: { en: 'Valid Security Features', hi: 'वैध सुरक्षा विशेषताएं', te: 'చెల్లుబాటు అయ్యే భద్రతా లక్షణాలు', ta: 'செல்லுபடியாகும் பாதுகாப்பு அம்சங்கள்' }, type: 'success' },
            { text: { en: 'Consistent Metadata', hi: 'संगत मेटाडेटा', te: 'స్థిరమైన మెటాడేటా', ta: 'சீரான మెటாடేటా' }, type: 'success' }
          ],
          breakdown: isForged ? { visual: 24, facial: 12, metadata: 45, text: 85 } : { visual: 92, facial: 95, metadata: 88, text: 94 },
          isIndianFormat: false,
          riskTags: isForged ? [
            { label: { en: 'Deepfake', hi: 'डीपफेक', te: 'డీప్‌ఫేక్', ta: 'டீப்ஃபேக்' }, color: 'red' },
            { label: { en: 'Tampered', hi: 'छेड़छाड़', te: 'ట్యాంపర్డ్', ta: 'சிதைக்கப்பட்டது' }, color: 'orange' }
          ] : [
            { label: { en: 'Verified', hi: 'सत्यापित', te: 'ధృవీకరించబడింది', ta: 'சரிபார்க்கப்பட்டது' }, color: 'green' }
          ],
          aiSummary: isForged ? {
            en: 'High probability of forgery detected. Face swap and metadata tampering confirmed.',
            hi: 'जालसाजी की उच्च संभावना पाई गई। फेस स्वैप और मेटाडेटा छेड़छाड़ की पुष्टि हुई।',
            te: 'ఫోర్జరీ జరిగే అవకాశం ఎక్కువగా ఉంది. ఫేస్ స్వాప్ మరియు మెటాడేటా ట్యాంపరింగ్ నిర్ధారించబడింది.',
            ta: 'மோசடி நடப்பதற்கான அதிக வாய்ப்பு கண்டறியப்பட்டது. முகம் மாற்றம் மற்றும் மெட்டாடேட்டா சிதைவு உறுதி செய்யப்பட்டது.'
          } : {
            en: 'Document appears authentic with high confidence across all forensic metrics.',
            hi: 'दस्तावेज़ सभी फोरेंसिक मेट्रिक्स में उच्च आत्मविश्वास के साथ प्रामाणिक प्रतीत होता है।',
            te: 'అన్ని ఫోరెన్సిక్ మెట్రిక్స్‌లో అధిక విశ్వాసంతో పత్రం ప్రామాణికంగా కనిపిస్తుంది.',
            ta: 'அனைத்து தடயவியல் அளவீடுகளிலும் அதிக நம்பிக்கையுடன் ஆவணம் உண்மையானதாகத் தோன்றுகிறது.'
          }
        };
        setAnalysisResult(mockResult);
        incrementScans({
          documentType: 'US Passport',
          trustScore: mockResult.trustScore,
          verdict: mockResult.trustScore >= 70 ? 'GENUINE' : 'FRAUD'
        });
        setAppState('dashboard');
      }, 4500);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setAnalysisResult(null);
    setAppState('upload');
    setCurrentPage('single');
  };

  const handleProtectedNavigation = (page: Page, featureName: string) => {
    if (plan === 'free' && (page === 'video' || page === 'multi' || page === 'api-docs')) {
      setPaywallFeature(featureName);
      setPaywallLimitReached(false);
      setPaywallOpen(true);
      return;
    }
    setCurrentPage(page);
    setNewAnalysisOpen(false);
    setMobileMenuOpen(false);
  };

  const navItems = [
    { id: 'user-dashboard', label: 'Dashboard', isNew: true },
    { id: 'pricing', label: 'Pricing', isNew: true },
    { id: 'threat', label: 'Threat Map' },
    { id: 'api-docs', label: 'API Docs' },
  ];

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-brand-bg">
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} message={authMessage} />
      <PaywallModal isOpen={paywallOpen} onClose={() => setPaywallOpen(false)} featureName={paywallFeature} isLimitReached={paywallLimitReached} />

      {/* Futuristic Background */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-brand-blue/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-brand-purple/10 blur-[150px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="w-full border-b border-white/5 bg-black/20 backdrop-blur-xl z-50 relative shrink-0">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={handleReset}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple p-[1px] group-hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-shadow duration-500">
              <div className="w-full h-full bg-brand-bg rounded-[11px] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-brand-blue" />
              </div>
            </div>
            <span className="font-semibold text-lg tracking-tight text-white group-hover:text-brand-blue transition-colors duration-300 hidden sm:block">
              {t.appTitle}
            </span>
          </div>
          
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {/* New Analysis Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNewAnalysisOpen(!newAnalysisOpen)}
                className={`flex items-center gap-1 transition-colors ${
                  ['single', 'multi', 'video'].includes(currentPage) ? 'text-brand-blue' : 'text-gray-400 hover:text-white'
                }`}
              >
                New Analysis <ChevronDown className="w-4 h-4" />
              </button>
              
              <AnimatePresence>
                {newAnalysisOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 mt-2 w-48 bg-brand-bg border border-white/10 rounded-xl shadow-xl overflow-hidden py-1 z-50"
                  >
                    <button onClick={() => { setCurrentPage('single'); setNewAnalysisOpen(false); }} className="w-full text-left px-4 py-2 text-gray-300 hover:bg-white/5 hover:text-white">Single Document</button>
                    <button onClick={() => handleProtectedNavigation('multi', 'Batch Upload')} className="w-full text-left px-4 py-2 text-gray-300 hover:bg-white/5 hover:text-white">Batch Upload</button>
                    <button onClick={() => handleProtectedNavigation('video', 'Video KYC Detection')} className="w-full text-left px-4 py-2 text-gray-300 hover:bg-white/5 hover:text-white">Video KYC</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'api-docs') handleProtectedNavigation('api-docs', 'API Documentation');
                  else if (item.id === 'user-dashboard' && !user) {
                    setAuthMessage("Sign in to view your dashboard");
                    setAuthModalOpen(true);
                  } else setCurrentPage(item.id as Page);
                }}
                className={`relative flex items-center gap-2 transition-colors ${
                  currentPage === item.id ? 'text-brand-blue' : 'text-gray-400 hover:text-white'
                }`}
              >
                {item.label}
                {item.isNew && (
                  <span className="px-1.5 py-0.5 rounded-full bg-brand-purple/20 text-brand-purple text-[10px] uppercase tracking-wider border border-brand-purple/30">
                    New
                  </span>
                )}
                {currentPage === item.id && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-brand-blue"
                  />
                )}
              </button>
            ))}
            <div className="w-px h-4 bg-white/10 mx-2" />
            <LanguageSelector />
            
            {/* Auth / Avatar */}
            {user ? (
              <div className="relative">
                <button 
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full bg-white/10" />
                  <span className="text-white font-medium">{user.name}</span>
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full right-0 mt-2 w-48 bg-brand-bg border border-white/10 rounded-xl shadow-xl overflow-hidden py-1 z-50"
                    >
                      <div className="px-4 py-2 border-b border-white/5 mb-1">
                        <div className="text-sm text-white font-medium">{user.name}</div>
                        <div className="text-xs text-gray-500 truncate">{user.email}</div>
                      </div>
                      <button onClick={() => { setCurrentPage('user-dashboard'); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-gray-300 hover:bg-white/5 hover:text-white text-sm">Dashboard</button>
                      <button onClick={() => { downgradeToFree(); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-gray-300 hover:bg-white/5 hover:text-white text-sm">Downgrade to Free (Dev)</button>
                      <button onClick={() => { logout(); setProfileOpen(false); setCurrentPage('single'); }} className="w-full text-left px-4 py-2 text-red-400 hover:bg-white/5 hover:text-red-300 text-sm flex items-center gap-2">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button 
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors text-sm"
              >
                Sign In
              </button>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <div className="flex lg:hidden items-center gap-4">
            <LanguageSelector />
            <button 
              className="text-gray-400 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-white/5 bg-black/40 backdrop-blur-xl overflow-hidden"
            >
              <div className="flex flex-col p-4 gap-4">
                <button onClick={() => { setCurrentPage('single'); setMobileMenuOpen(false); }} className="text-left text-gray-300 p-2">Single Document</button>
                <button onClick={() => handleProtectedNavigation('multi', 'Batch Upload')} className="text-left text-gray-300 p-2">Batch Upload</button>
                <button onClick={() => handleProtectedNavigation('video', 'Video KYC Detection')} className="text-left text-gray-300 p-2">Video KYC</button>
                
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'api-docs') handleProtectedNavigation('api-docs', 'API Documentation');
                      else if (item.id === 'user-dashboard' && !user) {
                        setAuthMessage("Sign in to view your dashboard");
                        setAuthModalOpen(true);
                      } else setCurrentPage(item.id as Page);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                      currentPage === item.id ? 'bg-brand-blue/10 text-brand-blue' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.isNew && (
                      <span className="px-2 py-1 rounded-full bg-brand-purple/20 text-brand-purple text-xs uppercase tracking-wider border border-brand-purple/30">
                        New
                      </span>
                    )}
                  </button>
                ))}
                
                {user ? (
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-left text-red-400 p-2 flex items-center gap-2">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                ) : (
                  <button onClick={() => { setAuthModalOpen(true); setMobileMenuOpen(false); }} className="text-left text-brand-blue p-2 font-medium">
                    Sign In
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content with Page Transitions */}
      <main className="flex-1 flex flex-col relative z-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          {currentPage === 'single' && (
            <motion.div
              key="single"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col"
            >
              {appState === 'upload' && (
                <motion.div 
                  key="upload"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 flex flex-col"
                >
                  <UploadView onUpload={handleUpload} />
                </motion.div>
              )}
              {appState === 'processing' && (
                <motion.div 
                  key="processing"
                  initial={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 flex flex-col"
                >
                  <ProcessingView />
                </motion.div>
              )}
              {appState === 'dashboard' && (
                <motion.div 
                  key="dashboard"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="flex-1 flex flex-col"
                >
                  <DashboardView onReset={handleReset} file={uploadedFile} analysisResult={analysisResult} />
                </motion.div>
              )}
            </motion.div>
          )}
          {currentPage === 'multi' && (
            <motion.div key="multi" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <MultiDocumentView />
            </motion.div>
          )}
          {currentPage === 'threat' && (
            <motion.div key="threat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <ThreatIntelligenceView />
            </motion.div>
          )}
          {currentPage === 'video' && (
            <motion.div key="video" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <VideoKYCView />
            </motion.div>
          )}
          {currentPage === 'user-dashboard' && (
            <motion.div key="user-dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <UserDashboardView />
            </motion.div>
          )}
          {currentPage === 'pricing' && (
            <motion.div key="pricing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <PricingView />
            </motion.div>
          )}
          {currentPage === 'api-docs' && (
            <motion.div key="api-docs" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <ApiDocsView />
            </motion.div>
          )}
          {currentPage === 'shared-result' && (
            <motion.div key="shared-result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="flex-1 flex flex-col">
              <SharedResultView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
