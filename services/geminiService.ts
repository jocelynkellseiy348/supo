import { GoogleGenAI, Type, Schema, Modality } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

// Define the response schema for the structured chat
const vocabularySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    word: { type: Type.STRING },
    meaning_jp: { type: Type.STRING },
    meaning_cn: { type: Type.STRING },
    pronunciation_guide: { type: Type.STRING },
  },
};

const feedbackSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "Rating 1-10 of the manager's response" },
    advice: { type: Type.STRING, description: "Advice in Japanese" },
    correction: { type: Type.STRING, description: "Improved version of manager's input" },
    vocabulary: { type: Type.ARRAY, items: vocabularySchema },
  },
};

const chatResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    guest_reply: { type: Type.STRING },
    guest_reply_jp: { type: Type.STRING },
    guest_reply_cn: { type: Type.STRING },
    manager_feedback: feedbackSchema,
  },
  required: ['guest_reply', 'guest_reply_jp', 'guest_reply_cn', 'manager_feedback'],
};

export const generateScenarioResponse = async (
  currentHistory: any[],
  userMessage: string,
  scenarioContext: string
) => {
  try {
    const model = 'gemini-2.5-flash';
    
    // Construct the full prompt context
    // We append the scenario context to the system instruction conceptually for this session
    const combinedSystemInstruction = `${SYSTEM_INSTRUCTION}\n\nSCENARIO CONTEXT: ${scenarioContext}`;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        ...currentHistory,
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: combinedSystemInstruction,
        responseMimeType: "application/json",
        responseSchema: chatResponseSchema,
        temperature: 0.7, // Some creativity for the roleplay
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No text in response");
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string, voiceName: 'Kore' | 'Puck' | 'Charon' = 'Kore'): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("No audio data generated");
        }
        return base64Audio;

    } catch (error) {
        console.error("Gemini TTS Error:", error);
        throw error;
    }
};

export const decodeAudio = (base64String: string): string => {
    return `data:audio/wav;base64,${base64String}`;
};

export const transcribeAudio = async (base64Audio: string, mimeType: string = 'audio/webm'): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{
                parts: [
                    {
                        inlineData: {
                            mimeType: mimeType,
                            data: base64Audio
                        }
                    },
                    { text: "Transcribe the audio to text precisely. Return only the transcription text. If the audio is silent or unintelligible, return an empty string." }
                ]
            }],
        });
        return response.text || "";
    } catch (error) {
        console.error("Gemini STT Error:", error);
        throw error;
    }
};