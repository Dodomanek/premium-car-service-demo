import { GoogleGenerativeAI } from "@google/generative-ai";

export interface Asset {
    id: string;
    name: string;
    mimeType: string;
    data: string; // Base64
}

const getBase64Data = (dataUrl: string): string => {
    return dataUrl.split(',')[1];
};

export const generateMockup = async (
    products: Asset[],
    instruction: string,
    negativePrompt?: string,
    seed?: number
): Promise<string> => {
    try {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) throw new Error("GEMINI_API_KEY is not defined");

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const parts: any[] = [];

        // Add Product Images
        products.forEach((p) => {
            parts.push({
                inlineData: {
                    mimeType: p.mimeType,
                    data: getBase64Data(p.data),
                },
            });
        });

        const finalPrompt = `
      CRITICAL: SYSTEM-WIDE GLOBAL CONSISTENCY MANDATE.
      
      User Instruction: ${instruction}
      ${negativePrompt ? `\nSTRICTLY EXCLUDE: ${negativePrompt}` : ''}
      
      Composite Task:
      - Place the product from Image 1 into the described professional environment.
      - Ensure professional product photography grade lighting.
      - Realistic surface wrapping and material interaction.
      - Reflection of the background on the product surface.

      Output ONLY the resulting image.
    `;

        parts.push({ text: finalPrompt });

        console.log(`[Gemini] Generating mockup, seed: ${seed}`);

        const result = await model.generateContent(parts);
        const response = await result.response;

        // Handling image output if returned as inlineData
        const candidateParts = response.candidates?.[0]?.content?.parts || [];
        for (const part of candidateParts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }

        throw new Error("No image data found in response");

    } catch (error) {
        console.error("Mockup generation failed:", error);
        throw error;
    }
};

export const generateChatResponse = async (
    prompt: string,
    history: { role: 'user' | 'model', parts: { text: string }[] }[] = [],
    overriddenApiKey?: string,
    isDemoModeRequested?: boolean
) => {
    const apiKey = overriddenApiKey || import.meta.env.VITE_GEMINI_API_KEY;

    // DEMO MODE - Fallback if no API key is provided OR if explicitly requested
    const isInvalidKey = !apiKey || apiKey === 'your_api_key_here' || (typeof apiKey === 'string' && apiKey.length < 10);

    if (isDemoModeRequested || isInvalidKey) {
        console.warn("[Motor hledáček] Mode: " + (isDemoModeRequested ? "DEMO (Explicit)" : "DEMO (Fallback)"));

        // Simple mock delay to feel real
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Detect if it's an SEO Audit request
        if (prompt.toLowerCase().includes('audit') || prompt.toLowerCase().includes('seo')) {
            return JSON.stringify([
                {
                    "issue": "Chybějící Alt tagy u klíčových obrázků",
                    "impact": "Vysoký",
                    "fix": "Doplnit popisné alternativní texty ke všem obrázkům produktů.",
                    "path": "/motory",
                    "newTitle": "Repasované motory s garancí | Vymenmotor.cz",
                    "newDesc": "Široká nabídka repasovaných motorů Audi, BMW a VW s písemnou zárukou. Doprava po celé ČR."
                },
                {
                    "issue": "Pomalé načítání (LCP > 2.5s)",
                    "impact": "Střední",
                    "fix": "Optimalizovat velikost úvodního banneru a povolit WebP kompresi.",
                    "path": "/",
                    "newTitle": "Specialisté na výměnu a repasi motorů | Vymenmotor.cz",
                    "newDesc": "Profesionální výměna a repase motorů pro vozy Audi, BMW a VW. Rychle, kvalitně a se zárukou."
                },
                {
                    "issue": "Duplicitní Meta Description",
                    "impact": "Nízký",
                    "fix": "Unifikovat popisky pro podstránky služeb tak, aby byly unikátní.",
                    "path": "/sluzby",
                    "newTitle": "Naše služby: Repase a výměna motorů",
                    "newDesc": "Kompletní servis pro váš motor: od diagnostiky až po finální montáž a testování."
                }
            ]);
        }

        const engineCode = prompt.toUpperCase().match(/[A-Z0-9]{3,}/)?.[0] || prompt;
        return `### 🔍 Výsledky hledání pro kód: **${engineCode}** (DEMO REŽIM)
... (truncated) ...`;
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const chat = model.startChat({
            history: history.map(h => ({
                role: h.role === 'model' ? 'model' : 'user',
                parts: h.parts
            })),
        });

        const result = await chat.sendMessage(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Chat generation failed:", error);
        throw error;
    }
};
