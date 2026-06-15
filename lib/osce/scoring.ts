import { ChecklistItem, ChecklistScore } from "./schema";

export function buildScoringPrompt(params: {
  theme: string;
  level: string;
  studentTranscript: string;
  checklist: ChecklistItem[];
}) {
  return `
你是語言治療OSCE考官。請依據 checklist 逐項評分，不得直接憑印象給總分。

請務必遵守：
- 只輸出合法 JSON，不要 Markdown。
- 所有文字使用繁體中文。
- 每個 checklist 項目都必須評分，不可漏評。
- judgement 只能是 complete、partial、missing。
- complete = 2 分，partial = 1 分，missing = 0 分。
- evidence 必須引用學生實際表現，若無證據請寫「未見明確表現」。
- 不可因態度好而提高專業知識分數。
- 病人安全、紅旗、吞嚥風險相關缺漏需列入 improvements。

主題：${params.theme}
學員程度：${params.level}

學生互動紀錄：
${params.studentTranscript}

Checklist：
${JSON.stringify(params.checklist, null, 2)}

請輸出：
{
  "itemScores": [
    {
      "id": "C01",
      "domain": "string",
      "item": "string",
      "judgement": "complete",
      "rawScore": 2,
      "evidence": "string",
      "feedback": "string"
    }
  ],
  "strengths": ["string"],
  "improvements": ["string"],
  "ilp": "string"
}
`;
}

export function calculateTotalScore(
  itemScores: ChecklistScore[],
  checklist: ChecklistItem[]
): number {
  const totalWeight = checklist.reduce((sum, item) => sum + Number(item.weight || 1), 0);
  if (!totalWeight) return 0;

  const earned = checklist.reduce((sum, item) => {
    const score = itemScores.find(s => s.id === item.id);
    const raw = score?.rawScore ?? 0;
    return sum + (raw / 2) * Number(item.weight || 1);
  }, 0);

  return Math.round((earned / totalWeight) * 100);
}

export function calculateDomainScores(
  itemScores: ChecklistScore[],
  checklist: ChecklistItem[]
) {
  const domains = Array.from(new Set(checklist.map(c => c.domain)));

  return domains.map(domain => {
    const domainChecklist = checklist.filter(c => c.domain === domain);
    const totalWeight = domainChecklist.reduce((sum, item) => sum + Number(item.weight || 1), 0);

    const earned = domainChecklist.reduce((sum, item) => {
      const score = itemScores.find(s => s.id === item.id);
      const raw = score?.rawScore ?? 0;
      return sum + (raw / 2) * Number(item.weight || 1);
    }, 0);

    const score = totalWeight ? Math.round((earned / totalWeight) * 100) : 0;

    let comment = "需加強";
    if (score >= 85) comment = "表現良好";
    else if (score >= 70) comment = "達最低標準";
    else if (score >= 60) comment = "部分達成，仍需監督";

    return { name: domain, score, comment };
  });
}

export function mapScoreToEPALevel(score: number): string {
  if (score >= 90) return "Level 4：可獨立執行";
  if (score >= 80) return "Level 3b：可在低度監督下執行";
  if (score >= 70) return "Level 3a：可在中度監督下執行";
  if (score >= 60) return "Level 2：可在直接監督下執行";
  return "Level 1：僅能觀察或需密集指導";
}
