
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBetSuggestions = async (): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Suggest 5 silly, fun, and safe bets for friends to make for R5. Examples: 'Can eat a burger in 5 mins', 'Can stand on one leg for 3 mins'. Keep them short and punchy.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      "Eat a burger in 5 minutes",
      "No blinking for 2 minutes",
      "Guess the next song on shuffle",
      "Finish a 500ml water bottle in 10s",
      "Name 10 Marvel movies in 30s"
    ];
  }
};

export const generateTrashTalk = async (winner: string, loser: string, challenge: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a funny, lighthearted 'victory message' for ${winner} who just beat ${loser} in a bet: '${challenge}'. Keep it under 20 words and friendly.`,
    });
    return response.text || `Pay up, ${loser}! ${winner} is the champion.`;
  } catch {
    return `Another R5 in the pocket! Well played ${winner}.`;
  }
};
