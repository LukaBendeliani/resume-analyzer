import { NextRequest, NextResponse } from "next/server";

// Directly use the internal pdf-parse lib to avoid test file dependency
// @ts-expect-error - internal path
import pdfParse from "pdf-parse/lib/pdf-parse.js";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let text = "";

    if (file.type === "application/pdf") {
      const data = await pdfParse(buffer);
      text = data.text;
    } else if (file.type === "text/plain") {
      text = new TextDecoder().decode(buffer);
    } else {
      return NextResponse.json(
        { error: "Unsupported file type. Use PDF or TXT." },
        { status: 400 }
      );
    }

    return NextResponse.json({ text: text.trim() });
  } catch (error) {
    console.error("Parse error:", error);
    return NextResponse.json(
      { error: "Failed to parse file" },
      { status: 500 }
    );
  }
}
