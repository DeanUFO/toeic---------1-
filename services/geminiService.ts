
import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedContent, QuizQuestion } from "../types";

/**
 * World-class senior frontend engineer's refactored Gemini Service.
 * Follows @google/genai guidelines:
 * - Uses gemini-3-flash-preview for text generation tasks.
 * - Instantiates GoogleGenAI inside functions using process.env.API_KEY.
 * - Uses .text property (direct access) for model response.
 * - Uses correct Type enum for responseSchema.
 */

const MODEL_NAME = "gemini-3-flash-preview";

// Helper for UI to show debug info safely
export const getApiKeyDebugInfo = () => {
  const key = process.env.API_KEY || "";
  return {
    exists: key.length > 0,
    length: key.length,
    preview: key.length > 4 ? `${key.substring(0, 3)}...` : "(empty)"
  };
};

export const generateWordContent = async (itemKey: string, itemType: string, itemMeaning: string): Promise<GeneratedContent> => {
  // Check for API key presence to trigger UI-level error handling if needed
  if (!process.env.API_KEY || process.env.API_KEY.trim().length === 0) {
    throw new Error("MISSING_API_KEY");
  }

  // Create instance right before API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    You are a TOEIC vocabulary expert teaching Traditional Chinese speakers.
    The user is studying the ${itemType} "${itemKey}" which means "${itemMeaning}".
    
    1. Provide a COMPREHENSIVE and DETAILED explanation of how this ${itemType} functions in English, specifically within business contexts (approx 3-5 sentences) in Traditional Chinese. Explain nuances, common combinations, or how it alters the meaning of words.
    2. List 5 HIGH-FREQUENCY TOEIC words containing this ${itemType}.
    3. For each word, provide:
       - The word itself.
       - Part of speech (e.g., n., v., adj.).
       - A concise English definition relevant to business/TOEIC.
       - A Traditional Chinese translation of the word.
       - A sample sentence demonstrating its usage in a TOEIC context (business meeting, email, travel, etc.).
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rootExplanation: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  partOfSpeech: { type: Type.STRING },
                  definition: { type: Type.STRING },
                  chineseTranslation: { type: Type.STRING },
                  exampleSentence: { type: Type.STRING },
                },
                required: ["word", "partOfSpeech", "definition", "chineseTranslation", "exampleSentence"],
              },
            },
          },
          required: ["rootExplanation", "words"],
        },
        temperature: 0.3,
      },
    });

    // Directly access .text property
    const jsonStr = response.text;
    if (jsonStr) {
      return JSON.parse(jsonStr.trim()) as GeneratedContent;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Error generating word content:", error);
    throw error;
  }
};

export const generateQuizQuestion = async (itemKey: string, itemType: string): Promise<QuizQuestion> => {
  if (!process.env.API_KEY || process.env.API_KEY.trim().length === 0) {
    throw new Error("MISSING_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Create a challenging single multiple-choice TOEIC grammar or vocabulary question that tests understanding of a word containing the ${itemType} "${itemKey}".
    The question should mimic Part 5 of the TOEIC exam (Incomplete Sentences).
    Provide 4 options, the correct answer index (0-3), and a short explanation in Traditional Chinese.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            correctAnswerIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
          },
          required: ["question", "options", "correctAnswerIndex", "explanation"],
        },
        temperature: 0.5,
      },
    });

    const jsonStr = response.text;
    if (jsonStr) {
      return JSON.parse(jsonStr.trim()) as QuizQuestion;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw error;
  }
};
