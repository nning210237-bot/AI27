import { NextResponse } from "next/server";
import { safeParseJSON } from "@/lib/osce/prompt";
import {
  buildScoringPrompt,
  calculateTotalScore,
  calculateDomainScores,
  mapScoreToEPALevel
} from "@/lib/osce/scoring";
import { ChecklistItem, ChecklistScore } from "@/lib/osce/schema";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const checklist: ChecklistItem[] = body.checklist || [];
    if (!checklist.length) {
      return NextResponse.json({ error: "缺少 checklist，無法評分" }, { status: 400 });
    }

    const prompt = buildScoringPrompt({
      theme: body.theme || "OSCE",
      level: body.level || "PGY",
      studentTranscript: body.studentTranscript || "",
      checklist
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
        temperature: 0,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: "OpenAI API錯誤", detail: errorText }, { status: 500 });
    }

    const data = await response.json();
    const text = data.output_text || data.output?.[0]?.content?.[0]?.text || "";
    const aiResult = safeParseJSON(text);

    const itemScores: ChecklistScore[] = (aiResult.itemScores || []).map((s: any) => {
      const raw =
        s.judgement === "complete" ? 2 :
        s.judgement === "partial" ? 1 :
        0;

      return {
        id: s.id,
        domain: s.domain,
        item: s.item,
        judgement: s.judgement,
        rawScore: raw,
        evidence: s.evidence || "未見明確表現",
        feedback: s.feedback || ""
      };
    });

    const totalScore = calculateTotalScore(itemScores, checklist);
    const domainScores = calculateDomainScores(itemScores, checklist);
    const epaLevel = mapScoreToEPALevel(totalScore);

    return NextResponse.json({
      totalScore,
      epaLevel,
      domainScores,
      itemScores,
      strengths: aiResult.strengths || [],
      improvements: aiResult.improvements || [],
      ilp: aiResult.ilp || ""
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "AI評分失敗" },
      { status: 500 }
    );
  }
}
