export interface Skill {
  name: string;
  category: "core" | "auxiliary" | "bonus";
  currentLevel: number;
  targetLevel: number;
  gap: string;
  suggestion: string;
  standard: string;
  projects: string[];
  resources: string[];
}

export interface RoadmapPhase {
  phase: string;
  duration: string;
  goal: string;
  tasks: string[];
  status?: "todo" | "in-progress" | "done";
}

export interface GenerateResult {
  summary: string;
  skills: Skill[];
  roadmap: RoadmapPhase[];
}

export interface UserInput {
  major: string;
  stage: string;
  weeklyHours: string;
  targetRole: string;
  existingSkills: string;
  extraNote: string;
  goal: string;
  preferredCity: string;
  preferredIndustry: string;
  salaryExpectation: string;
  personalInfo: string;
  capabilityExpectation: string;
}

export const STAGE_LABELS: Record<string, string> = {
  freshman: "大一",
  sophomore: "大二",
  junior: "大三",
  senior: "大四",
  grad: "研究生",
  work0: "应届毕业生",
  work1: "工作 1-2 年",
  work3: "工作 3-5 年",
};

export const HOURS_LABELS: Record<string, string> = {
  "5": "5 小时以内",
  "10": "5-10 小时",
  "15": "10-15 小时",
  "20": "15-20 小时",
  "25": "20 小时以上",
};
