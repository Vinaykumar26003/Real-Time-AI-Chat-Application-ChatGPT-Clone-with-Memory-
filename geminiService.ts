
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message } from "./types";

const API_KEY = process.env.API_KEY || "";

export const getGeminiResponseStream = async (
  messages: Message[],
  onChunk: (text: string) => void
) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  // Format messages for Gemini API
  // Filter out system messages or complex objects, just need user/assistant turns
  const contents = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: "You are a helpful and intelligent AI assistant powered by Gemini. Provide clear, accurate, and concise responses. Use markdown for formatting.",
      }
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(text);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateTitleFromMessage = async (message: string) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, 3-5 word title for a chat conversation that starts with this message: "${message}". Return only the title text.`,
    });
    return response.text?.trim().replace(/^"(.*)"$/, '$1') || "New Conversation";
  } catch (error) {
    return "New Conversation";
  }
};
