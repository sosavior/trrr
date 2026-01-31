
import { GoogleGenAI, Type } from "@google/genai";
import { QuoteInput, QuoteAnalysis } from "../types";

/**
 * 🛠️ AI Audit & Scanning Engine
 * Uses Gemini 3 Pro with Google Search Grounding.
 */
export const analyzeQuote = async (input: QuoteInput, isSecondOpinion: boolean = false): Promise<QuoteAnalysis> => {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key not configured. Please add NEXT_PUBLIC_GEMINI_API_KEY to your .env.local file.");
  }
  const ai = new GoogleGenAI({ apiKey });
  
  // If we have an image, we perform a multi-modal analysis
  const hasImage = input.imageUrl && input.imageUrl.startsWith('data:');
  
  const prompt = `
    TASK: Audit a service quote for market fairness in ${input.location}.
    ${hasImage ? "I have provided an image of the physical quote. Extract all relevant details first." : ""}
    SERVICE: ${input.serviceType}
    STATED AMOUNT: $${input.amount}
    DESCRIPTION: ${input.description}
    ${isSecondOpinion ? "STANCE: This is a SECOND OPINION. Be extremely skeptical. Look for inflated labor hours and redundant line items." : "STANCE: Initial market audit."}

    INSTRUCTIONS:
    1. Use Google Search to find current labor rates and parts costs for ${input.serviceType} in ${input.location}.
    2. Compare the user's quote ($${input.amount}) to local market medians.
    3. Return a highly detailed JSON analysis.

    REQUIRED JSON FORMAT:
    {
      "fairRangeMin": number,
      "fairRangeMax": number,
      "marketMedian": number,
      "overpaymentPercent": number,
      "savingsEstimate": number,
      "predictiveSavingsAnnual": number,
      "fairnessRating": "Fair" | "Slightly High" | "Overpriced" | "Extremely Overpriced",
      "analysisReasoning": "string",
      "negotiationTemplates": [
        { "tone": "Polite", "subject": "string", "message": "string" },
        { "tone": "Firm", "subject": "string", "message": "string" },
        { "tone": "Aggressive", "subject": "string", "message": "string" }
      ],
      "recommendedProviders": [
        { "name": "string", "rating": number, "reviewCount": number, "estimatedSavings": number }
      ]
    }
  `;

  try {
    interface ContentPart {
      text?: string;
      inlineData?: {
        data: string;
        mimeType: string;
      };
    }
    
    const contents: { parts: ContentPart[] } = { parts: [{ text: prompt }] };
    
    if (hasImage) {
      const base64Data = input.imageUrl!.split(',')[1];
      const mimeType = input.imageUrl!.split(';')[0].split(':')[1];
      contents.parts.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-1.5-pro",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fairRangeMin: { type: Type.NUMBER },
            fairRangeMax: { type: Type.NUMBER },
            marketMedian: { type: Type.NUMBER },
            overpaymentPercent: { type: Type.NUMBER },
            savingsEstimate: { type: Type.NUMBER },
            predictiveSavingsAnnual: { type: Type.NUMBER },
            fairnessRating: { type: Type.STRING },
            analysisReasoning: { type: Type.STRING },
            negotiationTemplates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  tone: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  message: { type: Type.STRING }
                },
                required: ["tone", "subject", "message"]
              }
            },
            recommendedProviders: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  rating: { type: Type.NUMBER },
                  reviewCount: { type: Type.NUMBER },
                  estimatedSavings: { type: Type.NUMBER }
                },
                required: ["name", "rating", "reviewCount", "estimatedSavings"]
              }
            }
          },
          required: [
            "fairRangeMin",
            "fairRangeMax",
            "marketMedian",
            "overpaymentPercent",
            "savingsEstimate",
            "predictiveSavingsAnnual",
            "fairnessRating",
            "analysisReasoning",
            "negotiationTemplates",
            "recommendedProviders"
          ]
        },
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 32768 }
      },
    });

    const jsonStr = response.text?.trim() || "{}";
    const parsed = JSON.parse(jsonStr) as QuoteAnalysis;

    // Extract citations for Search Grounding
    interface GroundingChunk {
      web?: {
        title?: string;
        uri?: string;
      };
    }
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] | undefined;
    const sources = groundingChunks?.map((chunk) => ({
      title: chunk.web?.title || 'Market Source',
      uri: chunk.web?.uri || '#'
    })).filter((s) => s.uri !== '#') || [];

    return { 
      ...parsed, 
      sources: sources.slice(0, 5)
    };
  } catch (error: any) {
    console.error("Audit Engine Failure:", error);
    
    // Provide more helpful error messages
    if (error.message?.includes('API key')) {
      throw new Error("Invalid API key. Please check your configuration.");
    }
    if (error.message?.includes('quota') || error.message?.includes('limit')) {
      throw new Error("API quota exceeded. Please try again later.");
    }
    if (error.message?.includes('network') || error.message?.includes('fetch')) {
      throw new Error("Network error. Please check your internet connection.");
    }
    
    throw new Error(error.message || "Market data unavailable. Please try again.");
  }
};
