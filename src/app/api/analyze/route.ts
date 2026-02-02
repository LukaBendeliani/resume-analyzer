import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const ANALYSIS_PROMPT = `You are an expert resume analyst and career coach. Analyze the following resume and provide a comprehensive assessment.

Return your analysis as a JSON object with this exact structure:
{
  "overallScore": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "skills": {
    "technical": ["<skill1>", "<skill2>", ...],
    "soft": ["<skill1>", "<skill2>", ...]
  },
  "atsScore": <number 0-100>,
  "atsIssues": ["<issue1>", "<issue2>", ...],
  "strengths": ["<strength1>", "<strength2>", ...],
  "improvements": [
    {
      "area": "<area name>",
      "issue": "<what's wrong>",
      "suggestion": "<how to fix>"
    }
  ],
  "keywordSuggestions": ["<keyword1>", "<keyword2>", ...],
  "sectionFeedback": {
    "experience": "<feedback>",
    "education": "<feedback>",
    "skills": "<feedback>",
    "summary": "<feedback>"
  }
}

Be specific, actionable, and constructive. Focus on what would help this person land more interviews.

RESUME:
`;

export async function POST(request: NextRequest) {
  try {
    const { resumeText } = await request.json();

    if (!resumeText || typeof resumeText !== "string") {
      return NextResponse.json(
        { error: "Resume text is required" },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const result = await model.generateContent(ANALYSIS_PROMPT + resumeText);
    const response = result.response;
    const text = response.text();

    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const analysis = JSON.parse(jsonStr.trim());

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze resume" },
      { status: 500 }
    );
  }
}
