import React from 'react';
import { motion } from 'motion/react';
import { Check, Zap, Shield, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PricingView() {
  const { plan, upgradeToPro } = useAuth();

  const handleUpgrade = () => {
    upgradeToPro();
    alert("Upgraded to Pro! 🎉");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Simple, transparent pricing</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Choose the right plan for your verification needs. Scale from free testing to enterprise-grade security.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
        {/* Free Tier */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col relative">
          {plan === 'free' && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-medium text-white">
              Current Plan
            </div>
          )}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-2">Free</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-white">₹0</span>
              <span className="text-gray-400">/month</span>
            </div>
            <p className="text-sm text-gray-400 mt-4">Perfect for testing and small projects.</p>
          </div>
          
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>10 scans per month</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Web app only</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>PDF report download</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>3 document types (Passport, DL, PAN)</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Community support</span>
            </li>
          </ul>

          <button 
            onClick={() => alert('Getting started with Free plan...')}
            className="w-full py-3 rounded-xl border border-white/20 text-white font-medium hover:bg-white/5 transition-colors"
          >
            Get Started
          </button>
        </div>

        {/* Pro Tier */}
        <div className="bg-brand-bg relative border-2 border-brand-blue rounded-3xl p-8 flex flex-col shadow-[0_0_50px_rgba(0,229,255,0.1)] transform md:-translate-y-4">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-brand-blue text-black rounded-full text-sm font-bold tracking-wide uppercase shadow-[0_0_20px_rgba(0,229,255,0.4)]">
            Most Popular
          </div>
          {plan === 'pro' && (
            <div className="absolute top-4 right-4 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-medium text-white">
              Current Plan
            </div>
          )}
          
          <div className="mb-8 mt-2">
            <h3 className="text-xl font-semibold text-brand-blue mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5" /> Pro
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-white">₹4,000</span>
              <span className="text-gray-400">/month</span>
            </div>
            <p className="text-sm text-gray-400 mt-4">For growing businesses needing API access.</p>
          </div>
          
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span className="font-medium text-white">2,000 scans per month</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Full REST API access + API keys</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Batch upload (up to 100 documents)</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>All 8 document types (Aadhaar, Visa, etc.)</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Video KYC deepfake detection</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Webhook fraud alerts</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Scan history (90 days)</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-brand-blue shrink-0" />
              <span>Priority support</span>
            </li>
          </ul>

          <button 
            onClick={handleUpgrade}
            disabled={plan === 'pro'}
            className={`w-full py-3 rounded-xl font-bold transition-colors ${
              plan === 'pro' 
                ? 'bg-white/10 text-gray-400 cursor-not-allowed' 
                : 'bg-brand-blue text-black hover:bg-white shadow-[0_0_20px_rgba(0,229,255,0.2)]'
            }`}
          >
            {plan === 'pro' ? 'Current Plan' : 'Start Free Trial'}
          </button>
        </div>

        {/* Enterprise Tier */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col relative">
          {plan === 'enterprise' && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-medium text-white">
              Current Plan
            </div>
          )}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-gray-400" /> Enterprise
            </h3>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold text-white">Custom</span>
            </div>
            <p className="text-sm text-gray-400 mt-4">For large organizations with custom needs.</p>
          </div>
          
          <ul className="space-y-4 mb-8 flex-1">
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Unlimited scans</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>On-premise / private cloud deployment</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>SSO + SAML integration</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Full audit logs</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Custom AI model training</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>Dedicated account manager + SLA</span>
            </li>
            <li className="flex items-start gap-3 text-gray-300">
              <Check className="w-5 h-5 text-gray-500 shrink-0" />
              <span>White-label option</span>
            </li>
          </ul>

          <button 
            onClick={() => alert('Contacting sales...')}
            className="w-full py-3 rounded-xl border border-white/20 text-white font-medium hover:bg-white/5 transition-colors"
          >
            Contact Sales
          </button>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {[
            { q: "Can I cancel anytime?", a: "Yes, cancel from dashboard, no questions asked." },
            { q: "Is my data secure?", a: "Documents are deleted after 24 hours, never stored permanently." },
            { q: "Do you support Indian documents?", a: "Yes, Aadhaar, PAN, Voter ID, Passport, Driving License." },
            { q: "What is the API rate limit?", a: "Pro: 10 requests/second. Enterprise: unlimited." },
            { q: "Can I get a demo?", a: "Yes, click Try Sample on the homepage for an instant demo." }
          ].map((faq, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h4 className="text-lg font-semibold text-white mb-2">{faq.q}</h4>
              <p className="text-gray-400">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
