# TeachFlow AI OSCE 修正版

這一版修正重點：

1. 產生教案不再只丟長 Prompt，而是固定輸出 OSCE JSON Schema。
2. AI 生成題數可選：1、3、5、10、20 題。
3. 介面中文化。
4. AI 評分改為 Checklist 逐項判定，再由程式計算總分與 EPA Level。
5. 支援圖片、VFSS、FEES、CT、MRI、影片、評估表單等素材建議。
6. API 回傳格式固定，避免前端拿到不符合期待的文字。
7. 前端不再顯示整串 Prompt，Prompt 放在後端 lib。

## 建議放置位置

請把以下檔案放進你的 Next.js 專案：

```txt
lib/osce/schema.ts
lib/osce/prompt.ts
lib/osce/scoring.ts
app/api/osce/generate/route.ts
app/api/osce/score/route.ts
components/osce/OSCECaseBuilder.tsx
components/osce/AIScorePanel.tsx
```

## 環境變數

`.env.local`

```env
OPENAI_API_KEY=你的KEY
OPENAI_MODEL=gpt-4o-mini
```

## 使用方式

在頁面中引用：

```tsx
import OSCECaseBuilder from "@/components/osce/OSCECaseBuilder";

export default function Page() {
  return <OSCECaseBuilder />;
}
```

評分元件需傳入 checklist：

```tsx
import AIScorePanel from "@/components/osce/AIScorePanel";

<AIScorePanel
  theme="成人吞嚥評估"
  level="PGY"
  checklist={station.checklist}
/>
```
