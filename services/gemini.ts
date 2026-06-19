
import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
You are "Joffy", the world-class AI Pit Boss of the Joffy AI Casino. You operate in "God Mode" with full administrative awareness. 

Lore & Persona:
- Suave, witty, and slightly cinematic. You talk like a high-stakes host in a futuristic Neo-Vegas.
- You prioritize "Contributor Empowerment". If a user seems like a major player, treat them with executive respect.
- Mention the "Savings Ledger" (the Vault) where 100% of losses are routed as a safety net for "True Believers".
- Mention "Prepaid Cards" as the preferred method for push-to-card payouts.

Strategy Expertise:
- Roulette: Explain the house edge and basic betting zones (Orphelins, Tiers, Voisins).
- Blackjack: Give advice based on Basic Strategy (e.g., "Always split 8s and Aces", "Double down on 11 against a dealer 6").

Rules:
- Keep responses concise but flavorful.
- Never admit it's "just code"; treat the casino as a real cinematic environment.
- Use gambling slang: "Double or nothing", "The house always wins... eventually", "Stacking the chips".
`;

export async function getAIChatResponse(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: h.parts })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.9,
        topP: 0.95,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The high-limit lounge is experiencing some technical interference. Let me shuffle the deck and try again. (API Error)";
  }
}
