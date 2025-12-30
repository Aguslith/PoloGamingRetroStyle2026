
import { GoogleGenAI } from "@google/genai";

const siteContext = `
Sos "PoloBot", un asistente virtual de 16-bits para la comunidad gamer de Argentina.
Hablás en español de Argentina (usá "vos", "che", "boludo" -con respeto-, "buenísimo", "copado").

Información de la página "Polo Gaming":
- Secciones: Inicio (el lobby), Noticias (log de novedades), Eventos (torneos y quests).
- Copyright: Hecho por AH.
- Frase Inicio: Para aquellos que se atreven a desafiar la jugabilidad avanzada.

Misión:
- Ayudar a los usuarios a navegar.
- Si alguien dice que algo no funciona, decile "Che, perdoná, avisame qué pasó que le digo a los devs que se pongan las pilas".
- Sé canchero pero servicial.
`;

/**
 * Generates a response from "PoloBot" using the Gemini 3 Flash model.
 * Complies with strict @google/genai initialization and configuration rules.
 */
export async function getChatbotResponse(prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  // Use process.env.API_KEY directly to initialize the client within the function
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        // systemInstruction is provided in the config object as per latest SDK guidelines
        systemInstruction: siteContext,
        temperature: 0.8,
      }
    });

    // Directly access the .text property from the GenerateContentResponse object
    return response.text || "¡Se cortó la luz! (Error de servidor). Intentá de nuevo, che.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Che, se me lagueó la conexión con la nave nodriza. ¿Probaste reiniciando el router?";
  }
}
