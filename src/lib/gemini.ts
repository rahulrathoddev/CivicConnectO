import { GoogleGenAI, Type } from "@google/genai";
import { COMPLAINT_CATEGORIES, PRIORITY_LEVELS } from "./constants";
import type {
  AiImproveResponse,
  ComplaintCategory,
  ComplaintPriority,
} from "@/types";

/**
 * Uses the official @google/genai SDK to analyze a citizen's raw complaint
 * description and return a structured, professional title, category,
 * rewritten description, and priority level.
 */
export async function improveComplaintWithAI(input: {
  description: string;
  location?: string;
  currentTitle?: string;
}): Promise<AiImproveResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Google Gemini API key to the .env file."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are the AI Complaint Assistant for CivicConnect, a municipal community issue reporting platform.

Analyze the citizen's draft complaint and transform it into a clear, polite, actionable municipal complaint report.

Citizen Draft Description:
"${input.description}"
${input.location ? `Location Context: "${input.location}"` : ""}
${input.currentTitle ? `Draft Title: "${input.currentTitle}"` : ""}

Instructions:
1. Identify the single best matching category from this exact list:
${COMPLAINT_CATEGORIES.map((c) => `- ${c}`).join("\n")}
2. Create a concise, clear, professional complaint title (5 to 12 words).
3. Rewrite the description clearly and professionally with objective civic details, safety or community impact, and helpful context (2 to 4 sentences). Do not invent fake street names or numbers that weren't provided.
4. Suggest a priority level from this exact list: Low, Medium, High.
   - High: immediate safety risk, severe flooding/sewage overflow, major road hazard, complete water outage, dark high-traffic intersection.
   - Medium: significant inconvenience, recurring garbage pileup, moderate road damage, single streetlight outage.
   - Low: minor aesthetic or maintenance issue without immediate safety threat.
5. Provide a short 1-sentence summaryNote explaining why you chose the category and priority.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: [...COMPLAINT_CATEGORIES],
          },
          description: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            enum: [...PRIORITY_LEVELS],
          },
          summaryNote: { type: Type.STRING },
        },
        required: ["title", "category", "description", "priority"],
      },
      temperature: 0.3,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini AI returned an empty response. Please try again.");
  }

  let parsed: Partial<AiImproveResponse>;
  try {
    parsed = JSON.parse(text) as Partial<AiImproveResponse>;
  } catch {
    throw new Error("Failed to parse structured output from Gemini AI.");
  }

  const validCategory = COMPLAINT_CATEGORIES.includes(
    parsed.category as ComplaintCategory
  )
    ? (parsed.category as ComplaintCategory)
    : "Other civic issues";

  const validPriority = PRIORITY_LEVELS.includes(
    parsed.priority as ComplaintPriority
  )
    ? (parsed.priority as ComplaintPriority)
    : "Medium";

  return {
    title: (parsed.title || "Community Civic Issue Report").trim(),
    category: validCategory,
    description: (parsed.description || input.description).trim(),
    priority: validPriority,
    summaryNote: parsed.summaryNote?.trim(),
  };
}
