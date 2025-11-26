import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LandmarkData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for structured data extraction
const landmarkSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Official name of the landmark/monument" },
    location: { type: Type.STRING, description: "City and Country" },
    description: { type: Type.STRING, description: "A brief 2-sentence overview" },
    history: { type: Type.STRING, description: "A detailed 3-paragraph history of the monument" },
    slogan: { type: Type.STRING, description: "A famous slogan, quote, or poetic description associated with it" },
    mainImagePrompt: { type: Type.STRING, description: "A detailed prompt to generate a photorealistic 360-degree equirectangular panoramic view of the landmark" },
    artifacts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          imagePrompt: { type: Type.STRING, description: "A prompt to generate an isolated, high-quality image of this specific artifact" }
        },
        required: ["name", "description", "imagePrompt"]
      }
    },
    materials: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          imagePrompt: { type: Type.STRING, description: "A prompt to generate a macro close-up texture shot of this material" }
        },
        required: ["name", "description", "imagePrompt"]
      }
    }
  },
  required: ["name", "location", "description", "history", "slogan", "artifacts", "materials", "mainImagePrompt"]
};

export const fetchLandmarkData = async (query: string): Promise<LandmarkData> => {
  const model = "gemini-2.5-flash";
  
  const response = await ai.models.generateContent({
    model,
    contents: `Provide detailed historical and architectural information about "${query}". Focus on accuracy and evocative descriptions.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: landmarkSchema,
      systemInstruction: "You are an expert historian and architectural guide. Provide output in strict JSON format."
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate landmark data");
  }

  return JSON.parse(response.text) as LandmarkData;
};

export const generateImage = async (prompt: string, aspectRatio: string = "16:9"): Promise<string> => {
  const model = "gemini-3-pro-image-preview"; // Using the high-quality image model

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any, // Cast because SDK types might be strict
        imageSize: "1K"
      }
    }
  });

  // Extract image from response
  // Iterate parts to find the inlineData (image)
  const parts = response.candidates?.[0]?.content?.parts;
  if (parts) {
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("No image generated");
};
