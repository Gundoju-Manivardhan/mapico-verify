export type Language = 'en' | 'hi' | 'te' | 'ta';

export interface LocalizedText {
  en: string;
  hi: string;
  te: string;
  ta: string;
}

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export interface AnalysisResult {
  documentType: LocalizedText;
  isIndianFormat: boolean;
  trustScore: number;
  breakdown: {
    visual: number;
    facial: number;
    metadata: number;
    text: number;
  };
  findings: Array<{
    type: 'success' | 'warning' | 'danger';
    text: LocalizedText;
  }>;
  riskTags: Array<{
    label: LocalizedText;
    color: 'red' | 'orange' | 'yellow' | 'green' | 'blue';
  }>;
  aiSummary: LocalizedText;
}
