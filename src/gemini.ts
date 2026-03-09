import { GoogleGenAI } from "@google/genai";

export async function generateContent(history: any[]): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing!");

  const ai = new GoogleGenAI({ apiKey });

  const formattedHistory = history.map((item) => {
    // GenAI formatting mapping
    return {
      role: item.role === "user" ? "user" : "model",
      parts: item.parts.map((p: any) => ({ text: p.text })),
    };
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash", // Use standard Gemini flash for fast responses
    contents: formattedHistory,
    config: {
      temperature: 0.2,
      maxOutputTokens: 8192,
    },
  });

  if (!response.text) {
    throw new Error("Empty response from AI model.");
  }
  return response.text;
}
