import { NextResponse } from "next/server";
import { buildOSCEGenerationPrompt, safeParseJSON } from "@/lib/osce/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const stationCount = Math.min(Math.max(Number(body.stationCount || 1), 1), 20);

    const prompt = buildOSCEGenerationPrompt({
      title: body.title || "OSCE教案",
      theme: body.theme || "成人吞嚥評估",
      level: body.level || "PGY",
      mode: body.mode || "OSCE",
      stationCount,
      durationMinutes: Number(body.durationMinutes || 15),
      readingMinutes: Number(body.readingMinutes || 2),
      includeMedia: Boolean(body.includeMedia),
      mediaTypes: body.mediaTypes || [],
      teacherNeeds: body.teacherNeeds || ""
    });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        input: prompt,
        temperature: 0.2,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: "OpenAI API錯誤", detail: errorText }, { status: 500 });
    }

    const data = await response.json();
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text || "";

    const parsed = safeParseJSON(text);

    if (!parsed.stations || !Array.isArray(parsed.stations)) {
      return NextResponse.json(
        { error: "AI回傳格式錯誤：缺少 stations", raw: parsed },
        { status: 422 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "OSCE教案生成失敗" },
      { status: 500 }
    );
  }
}
