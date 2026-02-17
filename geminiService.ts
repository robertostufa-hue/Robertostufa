
import { GoogleGenAI } from "@google/genai";
import { CompanyProfile, TaskDefinition } from "./types";

export const generateTaskContent = async (
  task: TaskDefinition,
  profile: CompanyProfile,
  extraInput?: string,
  numPosts: number = 3
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key non configurata");

  const ai = new GoogleGenAI({ apiKey });
  
  // Construct the prompt by replacing placeholders
  let customizedPrompt = task.prompt
    .replace("[SETTORE]", profile.sector)
    .replace("[ZONA]", profile.zone)
    .replace("[CLIENTE_IDEALE]", profile.idealClient)
    .replace("[OFFERTA_PRINCIPALE]", profile.mainOffer)
    .replace("[OBIETTIVO]", profile.objective)
    .replace("[COMPETITOR]", profile.competitors)
    .replace("[NUM_POST]", numPosts.toString())
    .replace("[EXTRA_INPUT]", extraInput || "un asset professionale");

  if (extraInput && !task.prompt.includes("[EXTRA_INPUT]")) {
    customizedPrompt += `\n\nNote aggiuntive dell'utente: ${extraInput}`;
  }

  const systemInstruction = `Sei l'assistente AI di "Roberto Stufa - Business Digital Partner". 
Sei un esperto content marketer senior per PMI italiane.
Il tuo obiettivo è generare contenuti pratici, efficaci e focalizzati sulla vendita per il mercato italiano. 
Usa un tono professionale ma estremamente diretto, focalizzati sul ROI e sulla differenziazione locale. 
Genera l'output in formato Markdown elegante, usando titoli H3, liste puntate e grassetti. 
Rispondi sempre in lingua ITALIANA. Se richiesto di fornire prompt per immagini, forniscili in INGLESE per compatibilità con i generatori AI.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: customizedPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Errore nella generazione del contenuto.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key non configurata");

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    if (!response.candidates?.[0]?.content?.parts) throw new Error("Risposta vuota dall'API Immagini");

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Nessuna immagine generata");
  } catch (error) {
    console.error("Image Generation Error:", error);
    throw error;
  }
};
