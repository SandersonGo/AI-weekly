import { GoogleGenAI } from "@google/genai";
import { WeeklyItem } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

export const generateSmartSummary = async (content: string, type: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return "错误：未检测到 API Key。";

  const prompt = `
    你是一个专业的 AI 行业分析师，为 "AI Weekly" 周刊服务。
    任务：为一张 ${type} 类型的卡片总结以下内容。
    格式：请仅返回一段 Markdown 格式的文本，包含 3 个要点：
    - **背景**: [问题背景或现状]
    - **创新**: [核心技术创新、产品亮点或核心观点]
    - **影响**: [对行业的影响或价值]
    
    要求：
    1. 使用中文回答。
    2. 总字数控制在 150 字以内。
    3. 语言精炼，高信噪比。
    
    需要总结的内容: "${content}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "无法生成总结。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "生成总结时出错，请稍后再试。";
  }
};

export const fetchTrendingItems = async (category: 'paper' | 'product' | 'quote' | 'all'): Promise<WeeklyItem[]> => {
    const ai = getClient();
    if (!ai) throw new Error("API Key missing");

    // 1. Calculate precise dates for "Last Week" based on SYSTEM TIME
    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);

    const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
    const startStr = sevenDaysAgo.toISOString().split('T')[0]; // YYYY-MM-DD
    
    const currentYear = today.getFullYear();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentMonthName = monthNames[today.getMonth()];

    // 2. Build explicit search topics with CURRENT YEAR and MONTH to force fresh results
    // We add the year and month explicitly to the query to defeat search engine ranking bias for old "famous" papers.
    let baseQuery = `AI news ${currentMonthName} ${currentYear}`; 
    let typeInstruction = "Mix of papers, products, and industry news";

    if (category === 'paper') {
        baseQuery = `latest AI research papers released ${currentMonthName} ${currentYear}`;
        typeInstruction = "Focus strictly on Research Papers or Open Source Models released THIS WEEK.";
    } else if (category === 'product') {
        baseQuery = `new AI product launch ${currentMonthName} ${currentYear}`;
        typeInstruction = "Focus strictly on New AI Products, Tools, or SaaS launched THIS WEEK.";
    } else if (category === 'quote') {
        baseQuery = `AI interview opinion ${currentMonthName} ${currentYear}`;
        typeInstruction = "Focus strictly on Quotes, Tweets, or Interviews from AI leaders from THIS WEEK.";
    }

    const prompt = `
      System Time: ${todayStr} (Year: ${currentYear}, Month: ${currentMonthName}).
      
      TASK: You are a real-time news aggregator. Use Google Search to find 4 distinct, NEW items related to "${baseQuery}".
      
      STRICT DATE CONSTRAINT: 
      - The items MUST be published between ${startStr} and ${todayStr}.
      - **DO NOT** return famous items from 2023 or 2024 (like original GPT-4, Sora, etc). 
      - Only return items that are trending *right now* in the last 7 days.
      
      CONTEXT: ${typeInstruction}
      
      OUTPUT FORMAT (Strict plain text, separator '@@@' for items, '|||' for fields):
      TYPE (paper/product/quote) ||| TITLE (Chinese preferred) ||| DATE (YYYY-MM-DD) ||| KEY_POINT (Short highlight) ||| LINK (Source URL) ||| DESCRIPTION (100 words detailed summary in Chinese)

      Example Output:
      paper|||DeepSeek-V5 发布|||${todayStr}|||性能超越 o1|||https://...|||DeepSeek 刚刚发布了...
    `;

    try {
        console.log(`Fetching AI news for range: ${startStr} to ${todayStr} using query: ${baseQuery}`);
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }] // Force Google Search
            }
        });

        // Debugging: Log the grounding metadata to see if search was actually used
        // console.log("Grounding Metadata:", response.candidates?.[0]?.groundingMetadata);

        const rawText = response.text || "";
        const itemStrings = rawText.split('@@@');
        const newItems: WeeklyItem[] = [];

        for (const itemStr of itemStrings) {
            const parts = itemStr.trim().split('|||');
            if (parts.length >= 6) {
                const typeRaw = parts[0].trim().toLowerCase();
                let type: 'paper' | 'product' | 'quote' = 'paper';
                
                if (typeRaw.includes('product') || typeRaw.includes('tool')) type = 'product';
                else if (typeRaw.includes('quote') || typeRaw.includes('opinion')) type = 'quote';
                else type = 'paper';

                // Double check date in post-processing if possible, but rely on LLM for now.
                const dateRaw = parts[2].trim();
                
                const baseItem = {
                    id: generateId(),
                    title: parts[1].trim(),
                    date: dateRaw,
                    tags: ['#本周最新', `#${currentMonthName}`],
                    summary: '',
                    originalContent: parts[5].trim(),
                    fullDescription: parts[5].trim(),
                };

                if (type === 'paper') {
                    newItems.push({
                        ...baseItem,
                        type: 'paper',
                        innovation: parts[3].trim(),
                        stars: 5,
                        authors: ['New Release'],
                        demoUrl: parts[4].trim(),
                        githubUrl: parts[4].trim()
                    });
                } else if (type === 'product') {
                    newItems.push({
                        ...baseItem,
                        type: 'product',
                        slogan: parts[3].trim(),
                        businessModel: 'Waitlist',
                        productType: 'App',
                        imageUrl: `https://picsum.photos/seed/${Math.random()}/600/400`,
                        tryItUrl: parts[4].trim()
                    });
                } else if (type === 'quote') {
                    newItems.push({
                        ...baseItem,
                        type: 'quote',
                        quote: parts[3].trim(),
                        authorName: 'AI News',
                        authorRole: 'Reporter',
                        authorAvatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
                        sourceUrl: parts[4].trim()
                    });
                }
            }
        }
        return newItems;

    } catch (e) {
        console.error("Failed to fetch trending items", e);
        return [];
    }
}