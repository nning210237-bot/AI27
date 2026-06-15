export type OSCELevel = "UGY" | "PGY" | "新進治療師" | "ST學生";
export type OSCEMode = "OSCE" | "Mini-CEX" | "DOPS" | "CbD";

export type MediaType =
  | "圖片"
  | "VFSS"
  | "FEES"
  | "CT"
  | "MRI"
  | "影片"
  | "評估表單";

export interface GenerateOSCEInput {
  title: string;
  theme: string;
  level: OSCELevel;
  mode: OSCEMode;
  stationCount: number;
  durationMinutes: number;
  readingMinutes: number;
  includeMedia: boolean;
  mediaTypes: MediaType[];
  teacherNeeds?: string;
}

export interface ChecklistItem {
  id: string;
  domain: string;
  item: string;
  weight: number;
  score0: string;
  score1: string;
  score2: string;
  purpose: string;
  deductionReason: string;
}

export interface OSCEStation {
  stationTitle: string;
  openingLine: string;
  blueprint: {
    knowledge: string[];
    skill: string[];
    attitude: string[];
    communication: string[];
    clinicalReasoning: string[];
    patientSafety: string[];
    epa: string;
    cbmeCompetencies: string[];
    passingScore: number;
  };
  case: {
    name: string;
    age: number;
    sex: string;
    birthday: string;
    education: string;
    occupation: string;
    maritalStatus: string;
    chiefComplaint: string;
    presentIllness: string;
    pastHistory: string;
    medicationHistory: string;
    familyHistory: string;
    lifeStyle: string;
    psychologicalStatus: string;
    functionalLimitations: string;
    icf: {
      bodyFunctions: string[];
      activities: string[];
      participation: string[];
      environmentalFactors: string[];
      personalFactors: string[];
    };
  };
  spSetting: {
    personality: string;
    emotion: string;
    speechStyle: string;
    bodyLanguage: string;
    responseRules: string[];
  };
  spScript: {
    section: string;
    therapistQuestion: string;
    spAnswer: string;
  }[];
  osceFlow: {
    minutes: number;
    task: string;
  }[];
  checklist: ChecklistItem[];
  globalRating: {
    domain: string;
    level1: string;
    level3: string;
    level5: string;
  }[];
  standardAnswer: {
    bestPractice: string[];
    bestQuestions: string[];
    bestExplanation: string[];
    bestEducation: string[];
    bestSuggestions: string[];
  };
  commonMistakes: string[];
  debrief: {
    learningPoints: string[];
    reflectionQuestions: string[];
    teacherDiscussion: string[];
  };
  mediaSuggestions: {
    type: string;
    purpose: string;
    description: string;
  }[];
}

export interface OSCEGeneratedResult {
  courseTitle: string;
  theme: string;
  level: OSCELevel | string;
  mode: OSCEMode | string;
  stations: OSCEStation[];
  consistencyCheck: {
    nameConsistent: boolean;
    ageConsistent: boolean;
    historyConsistent: boolean;
    checklistAligned: boolean;
    standardAnswerAligned: boolean;
  };
}

export interface ChecklistScore {
  id: string;
  domain: string;
  item: string;
  judgement: "complete" | "partial" | "missing";
  rawScore: 0 | 1 | 2;
  evidence: string;
  feedback: string;
}

export interface ScoreResult {
  totalScore: number;
  epaLevel: string;
  domainScores: {
    name: string;
    score: number;
    comment: string;
  }[];
  itemScores: ChecklistScore[];
  strengths: string[];
  improvements: string[];
  ilp: string;
}
