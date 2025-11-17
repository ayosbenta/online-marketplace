
import { GoogleGenAI, Type } from "@google/genai";

// Assume API_KEY is set in the environment
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getSearchSuggestions = async (query: string): Promise<string[]> => {
  if (!API_KEY) {
    // Fallback for when API key is not available
    if (query.toLowerCase().includes('react')) {
      return ["react portfolio", "react admin dashboard", "react native app", "react ecommerce template"];
    }
    return ["php script", "ios app template", "wordpress plugin", "html landing page"];
  }

  try {
    // FIX: Simplified prompt and added responseSchema for reliable JSON output.
    const prompt = `You are a search suggestion AI for a software marketplace. A user is searching for "${query}". Provide 5 relevant and concise search suggestions.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
            },
          },
        },
    });
    
    const text = response.text.trim();
    const suggestions = JSON.parse(text);

    if (Array.isArray(suggestions) && suggestions.every(s => typeof s === 'string')) {
      return suggestions;
    }
    return [];
  } catch (error) {
    console.error("Error fetching Gemini search suggestions:", error);
    return []; // Return an empty array on error
  }
};
