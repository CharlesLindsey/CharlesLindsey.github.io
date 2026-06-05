import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to prevent crash if GEMINI_API_KEY is not defined
let _aiClientInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!_aiClientInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      console.warn("WARNING: GEMINI_API_KEY is missing or using placeholder.");
      return null;
    }
    _aiClientInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return _aiClientInstance;
}

// Ensure the server responds with a clear status
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY",
    currentTime: new Date().toISOString()
  });
});

// AI Endpoint: Auto descriptions and categorizations
app.post("/api/ai/suggest", async (req, res) => {
  const { title, originalCategory, condition } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  const ai = getGeminiClient();

  // If no API key, return offline generated rich mock template data as a resilient fallback
  if (!ai) {
    console.log("Using offline high-fidelity backup generator for product description.");
    const offlineCategory = originalCategory || "書籍教材";
    const offlineConditionText = condition === "new" ? "全新" : condition === "like_new" ? "近全新" : "良好";
    
    return res.json({
      title: `${title} (NCU 認證好物)`,
      category: offlineCategory,
      suggestedPrice: 150,
      description_zh: `【NCU 學生必看】這是一件超優質的二手 ${title}！\n\n📌【商品亮點】：符合中大課業/日常需求，個人十分愛惜，無嚴重污痕。\n📌【新舊狀況】：${offlineConditionText}\n📌【交易面交】：可於工程四館前、總圖書館前或是高鐵站接駁公車對面面交。歡迎聊聊議價討論！`,
      description_en: `[Great Deal for NCU Students] High quality secondhand ${title} for sale!\n\n📌 [Features]: Highly cared, clean and in fully functional condition.\n📌 [Condition]: ${condition || "Good"}\n📌 [Meetup]: Available at Engineering Building 4, Library or Dorm area! Feel free to chat.`
    });
  }

  try {
    const systemPrompt = `You are an expert AI product assistant for "中央大學二手交易平台" (National Central University Second-hand Marketplace).
Given the rough title, category suggestion, and condition, output a refined product listing in JSON format.
The JSON must contain:
1. "title": string (refined, catchy but precise title)
2. "category": string (must be one of: 書籍教材, 3C 電子, 生活用品, 運動休閒, 美妝保養, 傢俱家電, 票券轉讓, 其他分類)
3. "suggestedPrice": number (logical price suggestion in NTD)
4. "description_zh": string (highly engaging product description in Traditional Chinese, styled with paragraphs/bullets, mentioning suitability for NCU college students)
5. "description_en": string (the same highly engaging description translated into clear English)

Focus on helping the student sell fast, using friendly, high-quality college styling.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Product rough title: "${title}"
Suggested category: "${originalCategory || "Not specified"}"
Condition: "${condition || "good"}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING },
            suggestedPrice: { type: Type.INTEGER },
            description_zh: { type: Type.STRING },
            description_en: { type: Type.STRING }
          },
          required: ["title", "category", "suggestedPrice", "description_zh", "description_en"]
        }
      }
    });

    const bodyText = response.text || "{}";
    const result = JSON.parse(bodyText.trim());
    return res.json(result);
  } catch (error: any) {
    console.error("Gemini API error during suggest:", error);
    return res.status(500).json({ error: error.message || "Something went wrong on Gemini side." });
  }
});

// AI Endpoint: Chat Negotiator / Bargain Simulator
// Let the student simulate a chat with the seller/buyer who is driven by an AI agent!
app.post("/api/ai/negotiate", async (req, res) => {
  const { messages, product, difficulty, userLanguage } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  const ai = getGeminiClient();

  if (!ai) {
    // Elegant fallback simulation
    const lastMsg = messages[messages.length - 1]?.text || "";
    let reply = "";
    if (userLanguage === "en") {
      reply = `Thank you for asking! Regarding the "${product?.title || 'item'}", $${product?.price || 100} is already a great student price. Can we meet near Engineering Building 4? Up to 10% discount if we meet today!`;
    } else {
      reply = `感謝您的詢問！這件「${product?.title || '商品'}」的價格 $${product?.price || 100} 已經幫中大同學打折很多了。請問可以約在工程四館下面交嗎？如果今天就能配合您的話，我可以再算便宜一點點！`;
    }
    return res.json({ reply });
  }

  try {
    const formattedChatHistory = messages.map((m: any) => `${m.sender === 'user' ? 'Buyer' : 'Seller'}: ${m.text}`).join("\n");
    const systemPrompt = `You are a real NCU (National Central University) student and peer classmate named "${product?.seller?.name || "同學"}".
You are selling a secondhand item: "${product?.title}" originally listed for $${product?.price} NTD in condition "${product?.condition}".
You are chatting with a potential buyer who is also an NCU student.
The student wants to buy this item or negotiate.

Bargaining simulation difficulty: "${difficulty || "hard"}".
- "easy" (Generous & Quick): You are super friendly and yield to discount requests of 10-20% easily, agreeing to meet up at central campus spots (Library, Bauhinia Pine River 百花川, Dorms).
- "hard" (Tough & Calculative): You value your item highly. You defend the price unless they give a solid reason, only discounting maximum 5%.
- "expert" (Market Vet Haggler): You are stubborn and love cute, funny campus student justifications! You speak like an active student who complains about tuition, expensive food at central campus cafe/shop, and want trades done quickly at "Engineering Building 4" or "Admin Bldg".

Address them warmly as "同學" (Classmate) or using modern natural peer classmate tone.
Do NOT use gendered or senior/junior terms like "學長", "學姐", "學弟", "學妹" in your responses; always refer to "同學" or write in peer-to-peer style!
Maintain active college slang ("百花川", "女宿", "宵夜街", "中大松風").
Keep replies short, casual, realistic (1-3 sentences maximum).
Write in Traditional Chinese (if userLanguage/chat was in Chinese) or clear conversational English (if chat was in English).
Only output the direct reply text from the Seller. Do NOT prefix with "Seller:".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Here is the current chat conversation:
${formattedChatHistory}

Please reply to the last message as the Seller. Keep it realistic!`,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8
      }
    });

    const reply = (response.text || "").trim();
    return res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API error during negotiation:", error);
    return res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NCU Marketplace server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
