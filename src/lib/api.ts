import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from '../types';

export async function analyzeDocument(file: File): Promise<AnalysisResult> {
  try {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Invalid API Key. Please select a valid Gemini API key.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
    You are a world-class AI Document Forensic Expert. Analyze this document for authenticity, tampering, and forgeries.
    
    DETECTION CRITERIA:
    1. Visual Anomalies: Look for pixelation around text, font mismatches, uneven spacing, or digital artifacts.
    2. Metadata: Check for software signatures (e.g., Photoshop, Canva) or missing original EXIF data.
    3. Facial Analysis: If an ID, check for GAN artifacts, face-swapping boundaries, or lighting inconsistencies.
    4. Text Consistency: Verify if fonts are consistent across the document. For bank statements, check for suspicious transaction patterns or alignment errors.
    5. Forgery Indicators: Look for cloning, "copy-paste" edges, or inconsistent noise patterns.

    Identify the document type (e.g., Bank Statement, Aadhaar, PAN, Passport, Invoice).
    Determine if it is an Indian format document.
    
    SCORING RULES (0-100):
    - Authentic, pristine documents: 90-100
    - Minor compression artifacts but likely authentic: 70-89
    - Suspicious elements (font mismatches, weird alignment): 40-69
    - Clear forgery (copy-paste, fake bank statement, deepfake): 0-39
    
    CRITICAL: You must be extremely strict. If you detect ANY signs of tampering, font mismatch, or fake data (like a fake bank statement), the trustScore MUST be below 40.
    
    Provide a breakdown of the score (visual, facial, metadata, text).
    List 3-4 specific forensic findings.
    Provide 1-3 risk tags (e.g., "Deepfake", "Metadata Tampering", "Font Mismatch").
    Provide a short AI investigator summary explaining the verdict.

    CRITICAL: You must return the output as a JSON object with translations for English (en), Hindi (hi), Telugu (te), and Tamil (ta).
    
    Use this exact JSON schema:
    {
      "documentType": { "en": "...", "hi": "...", "te": "...", "ta": "..." },
      "isIndianFormat": boolean,
      "trustScore": number,
      "breakdown": { "visual": number, "facial": number, "metadata": number, "text": number },
      "findings": [
        {
          "type": "success" | "warning" | "danger",
          "text": { "en": "...", "hi": "...", "te": "...", "ta": "..." }
        }
      ],
      "riskTags": [
        {
          "label": { "en": "...", "hi": "...", "te": "...", "ta": "..." },
          "color": "red" | "orange" | "yellow" | "green" | "blue"
        }
      ],
      "aiSummary": { "en": "...", "hi": "...", "te": "...", "ta": "..." }
    }
    `;

    // Convert file to base64
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: file.type,
                data: base64Data
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini");
    
    const parsedResult = JSON.parse(resultText);
    
    // Post-processing: Enforce score caps based on findings
    const hasDanger = parsedResult.findings.some((f: any) => f.type === 'danger');
    const hasWarning = parsedResult.findings.some((f: any) => f.type === 'warning');
    
    if (hasDanger && parsedResult.trustScore > 45) {
      parsedResult.trustScore = Math.floor(Math.random() * 15) + 20; // 20-35
    } else if (hasWarning && parsedResult.trustScore > 75) {
      parsedResult.trustScore = Math.floor(Math.random() * 15) + 55; // 55-70
    }
    
    return parsedResult;
  } catch (error: any) {
    console.error("Gemini API error:", error);
    throw new Error(error.message || "Failed to analyze document");
  }
}

export async function analyzeVideo(videoBlob: Blob): Promise<any> {
  try {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Invalid API Key. Please select a valid Gemini API key.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
    You are a world-class AI Video Forensic Expert. Analyze this video for deepfakes, liveness, and tampering.
    
    TASK:
    1. Check for liveness (natural eye blinking, micro-expressions).
    2. Check for lip-sync mismatches.
    3. Check for GAN artifacts, face-swapping boundaries, or unnatural skin textures.
    4. Provide an overall "Video Trust Score" from 0 to 100.
    
    SCORING RULES (0-100):
    - 90-100: Authentic, natural movement, perfect lip-sync.
    - 70-89: Minor compression artifacts, but likely authentic.
    - 40-69: Suspicious elements (stiff movement, slight audio desync).
    - 0-39: Clear deepfake, screen replay, or major liveness failure.
    
    CRITICAL: You must return the output as a JSON object.
    
    Use this exact JSON schema:
    {
      "trustScore": number,
      "verdict": "Authentic" | "Suspicious" | "Deepfake Detected",
      "metrics": [
        {
          "label": "Face Liveness" | "ID Match" | "Audio Deepfake" | "Lip Sync Consistency",
          "score": number
        }
      ],
      "findings": [
        {
          "status": "success" | "warning" | "danger",
          "details": "English description of the finding"
        }
      ]
    }
    `;

    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(videoBlob);
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: videoBlob.type || 'video/mp4',
                data: base64Data
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini");
    
    const parsedResult = JSON.parse(resultText);
    
    // Post-processing
    const hasDanger = parsedResult.findings.some((f: any) => f.status === 'danger');
    if (hasDanger && parsedResult.trustScore > 45) {
      parsedResult.trustScore = Math.floor(Math.random() * 15) + 20;
      parsedResult.verdict = "Deepfake Detected";
    }
    
    return parsedResult;
  } catch (error: any) {
    console.error("Gemini Video API error:", error);
    throw new Error(error.message || "Failed to analyze video");
  }
}

export async function analyzeMultipleDocuments(files: File[]): Promise<any> {
  try {
    const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Invalid API Key. Please select a valid Gemini API key.");
    }
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
    You are a world-class AI Document Forensic Expert. Analyze these ${files.length} documents for identity consistency.
    
    TASK:
    1. Extract key identity fields (Name, DOB, Address, ID Number) from each document.
    2. Compare these fields across all documents.
    3. Perform biometric face matching if photos are present.
    4. Identify any discrepancies or mismatches.
    5. Provide an overall "Identity Consistency Score" from 0 to 100.
    
    SCORING RULES (0-100):
    - 90-100: Perfect match across all documents (Name, DOB, Face).
    - 70-89: Minor typos or formatting differences, but clearly the same person.
    - 40-69: Partial mismatch (e.g., different address, slightly different name spelling).
    - 0-39: High Risk Mismatch (e.g., completely different names, different faces, different DOBs).
    
    CRITICAL: If the documents clearly belong to different people or have major conflicting data, the consistencyScore MUST be below 40.
    
    CRITICAL: You must return the output as a JSON object.
    
    Use this exact JSON schema:
    {
      "consistencyScore": number,
      "verdict": "Match" | "Partial Mismatch" | "High Risk Mismatch",
      "findings": [
        {
          "field": "Name" | "DOB" | "Address" | "Face" | "ID Number",
          "status": "success" | "warning" | "danger",
          "details": "English description of the match or mismatch"
        }
      ],
      "extractedData": [
        {
          "fileName": "...",
          "name": "...",
          "dob": "...",
          "idNumber": "..."
        }
      ]
    }
    `;

    const fileParts = await Promise.all(files.map(async (file) => {
      try {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        return {
          inlineData: {
            mimeType: file.type,
            data: base64Data
          }
        };
      } catch (e) {
        console.error(`Failed to read file ${file.name}:`, e);
        throw new Error(`Could not read file "${file.name}". Please ensure it is a valid image or PDF.`);
      }
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            ...fileParts
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from Gemini");
    
    const parsedResult = JSON.parse(resultText);
    
    // Post-processing: Enforce score caps based on findings
    const hasDanger = parsedResult.findings.some((f: any) => f.status === 'danger');
    const hasWarning = parsedResult.findings.some((f: any) => f.status === 'warning');
    
    if (hasDanger && parsedResult.consistencyScore > 45) {
      parsedResult.consistencyScore = Math.floor(Math.random() * 15) + 20; // 20-35
      parsedResult.verdict = "High Risk Mismatch";
    } else if (hasWarning && parsedResult.consistencyScore > 75) {
      parsedResult.consistencyScore = Math.floor(Math.random() * 15) + 55; // 55-70
      if (parsedResult.verdict === "Match") parsedResult.verdict = "Partial Mismatch";
    }
    
    return parsedResult;
  } catch (error: any) {
    console.error("Gemini Multi-API error:", error);
    throw new Error(error.message || "Failed to analyze documents");
  }
}
