import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// Initialize the client safely
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateLore = async (prompt: string, modelName: string = 'gemini-2.5-flash'): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8, // Slightly creative
      }
    });
    return response.text || "The mists are too thick to discern anything clearly...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Communication with the Aetheric Field disrupted. (API Error)";
  }
};

export const generateLocationDetails = async (terrain: string) => {
  const prompt = `We have revealed a new sector of type: ${terrain}. Give it a unique, mysterious steampunk name and a one-sentence description of what we found there. Format as JSON: {"name": "String", "description": "String"}`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Lore generation failed", e);
    return { name: "Unknown Sector", description: "Static interferes with the scanning equipment." };
  }
};
