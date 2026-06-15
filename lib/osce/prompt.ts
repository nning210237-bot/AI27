import { GenerateOSCEInput } from "./schema";

export function buildOSCEGenerationPrompt(input: GenerateOSCEInput): string {
  return `
你是台灣醫學中心「語言治療OSCE命題委員會」，請直接產出可放入平台的結構化資料。

請務必遵守：
- 只輸出合法 JSON，不要 Markdown，不要前後說明。
- 所有文字使用繁體中文。
- 必須產生 ${input.stationCount} 站，不可少於指定題數。
- 每站至少 30 個 checklist 項目。
- 每站至少 50 組 SP 劇本問答。
- checklist 必須對應 blueprint 與標準答案。
- SP 劇本必須符合「沒問不主動說、追問才補充」。
- 不要編造真實影像網址。需要影像時只產出 mediaSuggestions。
- 輸出前自行做一致性檢查。

使用者設定：
教案名稱：${input.title}
主題：${input.theme}
學員程度：${input.level}
評核模式：${input.mode}
產生題數：${input.stationCount}
總測驗時間：${input.durationMinutes} 分鐘
讀題時間：${input.readingMinutes} 分鐘
需要影像素材：${input.includeMedia ? "是" : "否"}
影像素材類型：${input.mediaTypes.join("、") || "無"}
教師需求：${input.teacherNeeds || "無"}

請輸出下列 JSON Schema，欄位不可省略：

{
  "courseTitle": "string",
  "theme": "string",
  "level": "string",
  "mode": "string",
  "stations": [
    {
      "stationTitle": "string",
      "openingLine": "string",
      "blueprint": {
        "knowledge": ["string"],
        "skill": ["string"],
        "attitude": ["string"],
        "communication": ["string"],
        "clinicalReasoning": ["string"],
        "patientSafety": ["string"],
        "epa": "string",
        "cbmeCompetencies": ["string"],
        "passingScore": 70
      },
      "case": {
        "name": "string",
        "age": 0,
        "sex": "string",
        "birthday": "string",
        "education": "string",
        "occupation": "string",
        "maritalStatus": "string",
        "chiefComplaint": "string",
        "presentIllness": "string",
        "pastHistory": "string",
        "medicationHistory": "string",
        "familyHistory": "string",
        "lifeStyle": "string",
        "psychologicalStatus": "string",
        "functionalLimitations": "string",
        "icf": {
          "bodyFunctions": ["string"],
          "activities": ["string"],
          "participation": ["string"],
          "environmentalFactors": ["string"],
          "personalFactors": ["string"]
        }
      },
      "spSetting": {
        "personality": "string",
        "emotion": "string",
        "speechStyle": "string",
        "bodyLanguage": "string",
        "responseRules": ["沒問不要主動回答", "問到才回答", "追問才補充", "不主動提示答案"]
      },
      "spScript": [
        {
          "section": "string",
          "therapistQuestion": "string",
          "spAnswer": "string"
        }
      ],
      "osceFlow": [
        {
          "minutes": 0,
          "task": "string"
        }
      ],
      "checklist": [
        {
          "id": "C01",
          "domain": "string",
          "item": "string",
          "weight": 1,
          "score0": "未完成標準",
          "score1": "部分完成標準",
          "score2": "完整完成標準",
          "purpose": "string",
          "deductionReason": "string"
        }
      ],
      "globalRating": [
        {
          "domain": "string",
          "level1": "明顯不足",
          "level3": "符合最低標準",
          "level5": "表現優良"
        }
      ],
      "standardAnswer": {
        "bestPractice": ["string"],
        "bestQuestions": ["string"],
        "bestExplanation": ["string"],
        "bestEducation": ["string"],
        "bestSuggestions": ["string"]
      },
      "commonMistakes": ["string"],
      "debrief": {
        "learningPoints": ["string"],
        "reflectionQuestions": ["string"],
        "teacherDiscussion": ["string"]
      },
      "mediaSuggestions": [
        {
          "type": "圖片/VFSS/FEES/CT/MRI/影片/評估表單",
          "purpose": "string",
          "description": "string"
        }
      ]
    }
  ],
  "consistencyCheck": {
    "nameConsistent": true,
    "ageConsistent": true,
    "historyConsistent": true,
    "checklistAligned": true,
    "standardAnswerAligned": true
  }
}
`;
}

export function safeParseJSON(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(text.slice(start, end + 1));
    }
    throw new Error("AI 回傳內容不是合法 JSON");
  }
}
