import React from 'react';
import { motion } from 'motion/react';
import { Book, Code, Terminal, Key } from 'lucide-react';

export function ApiDocsView() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-blue/20 mb-6">
          <Book className="w-8 h-8 text-brand-blue" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">API Documentation</h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Integrate Mapico Verify into your own applications with our REST API.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Getting Started</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-brand-blue hover:underline">Authentication</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Rate Limits</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Errors</a></li>
            </ul>
          </div>
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Endpoints</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-white">POST /v1/analyze</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">POST /v1/batch</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">GET /v1/results/:id</a></li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Key className="w-6 h-6 text-brand-blue" />
              Authentication
            </h2>
            <p className="text-gray-400 mb-6">
              Authenticate your API requests using your secret API key. Include the key in the Authorization header.
            </p>
            <div className="bg-black/60 rounded-xl p-4 border border-white/5 font-mono text-sm text-gray-300">
              Authorization: Bearer YOUR_API_KEY
            </div>
          </div>

          <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Code className="w-6 h-6 text-brand-blue" />
              Analyze Document
            </h2>
            <p className="text-gray-400 mb-6">
              Upload a document image or PDF for forensic analysis.
            </p>
            
            <h4 className="text-white font-medium mb-2">Request</h4>
            <div className="bg-black/60 rounded-xl p-4 border border-white/5 font-mono text-sm text-gray-300 mb-6">
              <div className="text-green-400 mb-2">POST /v1/analyze</div>
              <div>Content-Type: multipart/form-data</div>
              <br/>
              <div>file: (binary)</div>
            </div>

            <h4 className="text-white font-medium mb-2">Response</h4>
            <div className="bg-black/60 rounded-xl p-4 border border-white/5 font-mono text-sm text-gray-300">
              <pre>{`{
  "id": "req_12345",
  "trustScore": 85,
  "verdict": "GENUINE",
  "documentType": "Passport",
  "findings": [
    {
      "type": "success",
      "text": "Valid security features detected"
    }
  ]
}`}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
