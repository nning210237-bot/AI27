"use client";

import { useState } from "react";

export default function AIScorePanel({
  theme,
  level,
  checklist
}: {
  theme: string;
  level: string;
  checklist: any[];
}) {
  const [studentTranscript, setStudentTranscript] = useState("");
  const [score, setScore] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function scoreStudent() {
    setLoading(true);
    setScore(null);

    const res = await fetch("/api/osce/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        theme,
        level,
        studentTranscript,
        checklist
      })
    });

    const data = await res.json();
    setScore(data);
    setLoading(false);
  }

  return (
    <section className="rounded-2xl border p-6 bg-white shadow-sm">
      <h2 className="text-2xl font-bold mb-4">AI評分</h2>

      <label className="block font-semibold mb-1">學生互動紀錄</label>
      <textarea
        className="w-full border rounded-xl p-3 h-40 mb-4"
        value={studentTranscript}
        onChange={e => setStudentTranscript(e.target.value)}
        placeholder="貼上學生與AI病人的對話紀錄，或語音轉文字內容。"
      />

      <button
        onClick={scoreStudent}
        disabled={loading}
        className="rounded-xl bg-emerald-600 text-white px-6 py-3 font-bold"
      >
        {loading ? "AI評分中..." : "結束並AI評分"}
      </button>

      {score?.error && (
        <div className="mt-4 rounded-xl bg-red-50 text-red-700 p-4">
          {score.error}
        </div>
      )}

      {score && !score.error && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl bg-slate-100 p-5">
            <div className="text-lg font-semibold">總分</div>
            <div className="text-5xl font-bold">{score.totalScore}</div>
            <div className="mt-2 text-teal-700 font-bold">{score.epaLevel}</div>
          </div>

          <div>
            <h3 className="font-bold mb-2">能力向度表現</h3>
            {score.domainScores?.map((d: any) => (
              <div key={d.name} className="mb-3">
                <div className="flex justify-between">
                  <span>{d.name}</span>
                  <span>{d.score}</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-2 bg-teal-700" style={{ width: `${d.score}%` }} />
                </div>
                <p className="text-sm text-gray-600">{d.comment}</p>
              </div>
            ))}
          </div>

          <div>
            <h3 className="font-bold">優勢</h3>
            <ul className="list-disc pl-6">
              {score.strengths?.map((x: string, i: number) => <li key={i}>{x}</li>)}
            </ul>
          </div>

          <div>
            <h3 className="font-bold">待改善</h3>
            <ul className="list-disc pl-6">
              {score.improvements?.map((x: string, i: number) => <li key={i}>{x}</li>)}
            </ul>
          </div>

          <div>
            <h3 className="font-bold">AI生成ILP</h3>
            <p className="whitespace-pre-wrap">{score.ilp}</p>
          </div>

          <details className="rounded-xl bg-slate-50 p-4">
            <summary className="font-bold cursor-pointer">逐項評分明細</summary>
            <pre className="mt-3 overflow-auto text-sm">{JSON.stringify(score.itemScores, null, 2)}</pre>
          </details>
        </div>
      )}
    </section>
  );
}
