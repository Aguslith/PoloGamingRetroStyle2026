
import { GoogleGenAI, Type } from "@google/genai";
import { NewsItem } from "../types";

export async function fetchExternalNews(): Promise<NewsItem[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const prompt = `
    SOS UN ANALISTA DE INTELIGENCIA GAMER.
    Extraé las 6 noticias más importantes y recientes de estas fuentes:
    1. https://vandal.elespanol.com/noticias/videojuegos
    2. https://www.3djuegos.com/noticias
    3. https://www.extragamers.com.ar/
    4. https://tn.com.ar/tags/videojuegos/
    5. https://www.levelup.com/noticias/

    Para cada noticia, devolvé exactamente:
    - title: Título real y completo de la nota.
    - content: Un resumen ejecutivo de 120 caracteres máximo.
    - tag: El nombre de la fuente (Vandal, 3DJuegos, Extragamers, TN o LevelUp).
    - date: Cuándo se publicó (ej: "Hace 15 min", "Hoy").
    - sourceUrl: El enlace real y directo a la noticia.

    Devolvé estrictamente un array JSON. NO INCLUYAS IMÁGENES.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              tag: { type: Type.STRING },
              date: { type: Type.STRING },
              sourceUrl: { type: Type.STRING },
            },
            required: ["title", "content", "tag", "date", "sourceUrl"],
          },
        },
      },
    });

    const news = JSON.parse(response.text || "[]");
    return news.map((n: any, i: number) => ({
      ...n,
      id: `ext-${Date.now()}-${i}`
    }));
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}
