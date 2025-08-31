
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface ImageData {
  base64: string;
  mimeType: string;
}

export const generateVirtualTryOn = async (
  userImageBase64: string,
  userImageMimeType: string,
  outfitImageBase64: string,
  outfitImageMimeType: string
): Promise<ImageData | null> => {
  const prompt = `
    Virtually try on the outfit from the second image on the person in the first image.
    It is crucial to preserve the person's face, hair, and expression exactly as they are in the first image.
    Replace only their clothing with the outfit from the second image.
    Ensure the fit is realistic, with natural folds, shadows, and correct proportions.
    Generate a new, high-quality background that complements the style of the new outfit.
    Do not alter the person's body shape or pose.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: userImageBase64,
              mimeType: userImageMimeType,
            },
          },
          {
            inlineData: {
              data: outfitImageBase64,
              mimeType: outfitImageMimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });
    
    // The API should return one or more candidates. We'll use the first one.
    const candidate = response.candidates?.[0];
    if (!candidate) {
      throw new Error("No candidates returned from the API.");
    }

    // Iterate through the parts of the response to find the generated image.
    for (const part of candidate.content.parts) {
      if (part.inlineData && part.inlineData.mimeType.startsWith('image/')) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType,
        };
      }
    }

    // If no image part is found, something went wrong.
    console.warn("API response did not contain an image part:", response);
    return null;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to communicate with the AI model. Please check your API key and try again.");
  }
};
