"use client";

import { useState } from "react";

const THEMES = [
  "成人吞嚥評估",
  "成人吞嚥治療",
  "成人嗓音評估",
  "成人嗓音治療",
  "成人失語症評估",
  "成人失語症治療",
  "成人言語評估",
  "成人言語治療",
  "兒童構音評估",
  "兒童構音治療",
  "兒童語言評估",
  "兒童語言治療",
  "兒童吞嚥評估",
  "兒童吞嚥治療"
];

const MEDIA_TYPES = ["圖片", "VFSS", "FEES", "CT", "MRI", "影片", "評估表單"];

export default function OSCECaseBuilder() {
  const [title, setTitle] = useState("成人吞嚥評估-OSCE教案01");
  const [theme, setTheme] = useState("成人吞嚥評估");
  const [level, setLevel] = useState("PGY");
  const [mode, setMode] = useState("OSCE");
  const [stationCount, setStationCount] = useState(1);
  const [includeMedia, setIncludeMedia] = useState(false);
  const [mediaTypes, setMediaTypes] = useState<string[]>([]);
  const [teacherNeeds, setTeacherNeeds] = useState("");
  const [result, setResult] = useState<any>(null);
  const [selectedStationIndex, setSelectedStationIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  function toggleMediaType(type: string) {
    setMediaTypes(prev =>
      prev.includes(type) ? prev.filter(x => x !== type) : [...prev, type]
    );
  }

  async function generateOSCE() {
    setLoading(true);
    setResult(null);

    const res = await fetch("/api/osce/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        theme,
        level,
        mode,
        stationCount,
        includeMedia,
        mediaTypes,
        teacherNeeds
      })
    });

    const data = await res.json();
    setResult(data);
    setSelectedStationIndex(0);
    setLoading(false);
  }

  const station = result?.stations?.[selectedStationIndex];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 p-6 bg-slate-50 min-h-screen">
      <section className="rounded-2xl border p-6 bg-white shadow-sm">
        <h2 className="text-2xl font-bold mb-4">教案設定</h2>

        <label className="block font-semibold mb-1">教案名稱</label>
        <input
          className="w-full border rounded-xl p-3 mb-4"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <label className="block font-semibold mb-1">主題</label>
        <select
          className="w-full border rounded-xl p-3 mb-4"
          value={theme}
          onChange={e => setTheme(e.target.value)}
        >
          {THEMES.map(t => <option key={t}>{t}</option>)}
        </select>

        <label className="block font-semibold mb-1">學員程度</label>
        <div className="grid grid-cols-2 gap-3 mb-4">
          {["UGY", "PGY", "新進治療師", "ST學生"].map(x => (
            <button
              key={x}
              onClick={() => setLevel(x)}
              className={`rounded-xl p-3 border font-semibold ${level === x ? "bg-teal-700 text-white" : "bg-white"}`}
            >
              {x}
            </button>
          ))}
        </div>

        <label className="block font-semibold mb-1">評核模式</label>
        <select
          className="w-full border rounded-xl p-3 mb-4"
          value={mode}
          onChange={e => setMode(e.target.value)}
        >
          {["OSCE", "Mini-CEX", "DOPS", "CbD"].map(x => <option key={x}>{x}</option>)}
        </select>

        <label className="block font-semibold mb-1">AI生成題目數量</label>
        <select
          className="w-full border rounded-xl p-3 mb-4"
          value={stationCount}
          onChange={e => setStationCount(Number(e.target.value))}
        >
          {[1, 3, 5, 10, 20].map(n => <option key={n} value={n}>{n} 題</option>)}
        </select>

        <label className="flex items-center gap-2 font-semibold mb-3">
          <input
            type="checkbox"
            checked={includeMedia}
            onChange={e => setIncludeMedia(e.target.checked)}
          />
          需要圖片、VFSS、FEES或其他影像素材
        </label>

        {includeMedia && (
          <div className="flex flex-wrap gap-2 mb-4">
            {MEDIA_TYPES.map(type => (
              <button
                key={type}
                onClick={() => toggleMediaType(type)}
                className={`rounded-full border px-4 py-2 ${mediaTypes.includes(type) ? "bg-teal-700 text-white" : "bg-white"}`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        <label className="block font-semibold mb-1">教師需求</label>
        <textarea
          className="w-full border rounded-xl p-3 mb-4 h-28"
          placeholder="例：希望加入紅旗辨識、吞嚥安全、家屬衛教、VFSS判讀、術後衛教等。"
          value={teacherNeeds}
          onChange={e => setTeacherNeeds(e.target.value)}
        />

        <button
          onClick={generateOSCE}
          disabled={loading}
          className="rounded-xl bg-emerald-600 text-white px-6 py-3 font-bold"
        >
          {loading ? "AI生成中..." : "生成OSCE教案"}
        </button>
      </section>

      <section className="rounded-2xl border p-6 bg-white shadow-sm">
        <h2 className="text-2xl font-bold mb-4">案例編輯器</h2>

        {!result && <p className="text-gray-500">尚未生成教案。</p>}

        {result?.stations?.length > 0 && (
          <>
            <label className="block font-semibold mb-1">選擇考站</label>
            <select
              className="w-full border rounded-xl p-3 mb-4"
              value={selectedStationIndex}
              onChange={e => setSelectedStationIndex(Number(e.target.value))}
            >
              {result.stations.map((s: any, index: number) => (
                <option key={index} value={index}>
                  第 {index + 1} 題：{s.stationTitle}
                </option>
              ))}
            </select>

            <div className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-bold">開場白</h3>
                <p>{station.openingLine}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-bold">案例背景</h3>
                <p className="whitespace-pre-wrap">
                  {station.case?.name}，{station.case?.age}歲，主訴：{station.case?.chiefComplaint}
                </p>
                <p className="mt-2 whitespace-pre-wrap">{station.case?.presentIllness}</p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-bold">Checklist項目數</h3>
                <p>{station.checklist?.length || 0} 項</p>
              </div>

              <div className="rounded-xl bg-slate-950 text-white p-4 max-h-[480px] overflow-auto">
                <pre className="text-sm">{JSON.stringify(station, null, 2)}</pre>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
