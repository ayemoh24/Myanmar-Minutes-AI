import { GoogleGenAI, Type } from "@google/genai";
import { MeetingData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert Blob to Base64
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateMeetingMinutes = async (audioBlob: Blob): Promise<MeetingData> => {
  try {
    const base64Audio = await blobToBase64(audioBlob);

    // Using gemini-2.5-flash-latest or similar capable model for audio processing
    // Note: 'gemini-flash-latest' maps to the latest flash model which is multimodal.
    const modelId = 'gemini-2.0-flash-exp'; // Explicitly using a capable multimodal model or fallback to flash-latest
    
    // We use a JSON schema to ensure structured output in Myanmar
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type || 'audio/webm',
              data: base64Audio
            }
          },
          {
            text: `
              You are an expert secretary fluent in Myanmar (Burmese) language.
              Please listen to the attached audio recording of a meeting carefully.
              
              Task 1: Transcribe the audio exactly as spoken in Myanmar language.
              Task 2: Create a professional meeting minute summary in Myanmar language.
              
              The output must be a valid JSON object with the following structure:
              {
                "title": "A suitable title for the meeting in Myanmar",
                "summary": "A concise executive summary of the meeting in Myanmar",
                "transcript": "The full verbatim transcript in Myanmar",
                "keyPoints": ["List of key points discussed in Myanmar"],
                "actionItems": ["List of action items/tasks in Myanmar"],
                "decisions": ["List of decisions made in Myanmar"]
              }
              
              Ensure all text values are in Myanmar language (Burmese).
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            transcript: { type: Type.STRING },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            decisions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "summary", "transcript", "keyPoints", "actionItems", "decisions"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    const data = JSON.parse(text);
    
    return {
      ...data,
      date: new Date().toLocaleDateString('my-MM') // Add current date
    };

  } catch (error) {
    console.error("Error generating meeting minutes:", error);
    throw error;
  }
};
