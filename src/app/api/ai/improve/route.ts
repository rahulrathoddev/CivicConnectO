import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { improveComplaintWithAI } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Please log in to use the AI Complaint Assistant." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const location =
      typeof body.location === "string" ? body.location.trim() : undefined;
    const currentTitle =
      typeof body.title === "string" ? body.title.trim() : undefined;

    if (!description || description.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please write at least 10 characters in the complaint description so Gemini AI can analyze and improve it.",
        },
        { status: 400 }
      );
    }

    const result = await improveComplaintWithAI({
      description,
      location,
      currentTitle,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI improve error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to enhance complaint with Gemini AI.";

    const isMissingKey = message.includes("GEMINI_API_KEY");
    return NextResponse.json(
      { error: message },
      { status: isMissingKey ? 503 : 500 }
    );
  }
}
