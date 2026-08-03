// ============ V1 类型（保留兼容） ============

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

// 模块九：任务颗粒度细化 —— task 支持字符串和对象两种格式（向下兼容）
export interface TaskObject {
  name: string;
  hours?: number;
  scope?: string;
  deliverable?: string;
}
export type Task = string | TaskObject;

export interface RoadmapPhase {
  phase: string;
  duration: string;
  goal: string;
  tasks: Task[];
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

// ============ V2 新增类型 ============

// V2 自评维度
export type AssessmentScore = {
  逻辑思维: number;  // 1-5
  沟通表达: number;
  学习能力: number;
  数据分析: number;
  团队协作: number;
  抗压能力: number;
  skillA: number;  // 岗位相关维度A
  skillB: number;  // 岗位相关维度B
};

// V2 技能迁移分析结果
export type SkillTransferResult = {
  transferable: { skill: string; degree: string; scenario: string }[];
  needStrengthen: { name: string; gap: number; priority: string }[];
  hiddenAdvantage: string;
};

// V2 差距项
export type GapItem = {
  name: string;
  category: string;
  current: number;
  target: number;
  gap: number;
  priority: "high" | "medium" | "low";
  gapText: string;
};

// V2 完整结果
export type V2Result = {
  gaps: GapItem[];
  roadmap: {
    phases: {
      phase: string;
      goal: string;
      tasks: Task[];
      related_skills: string[];
      defaultDuration: string;
      adjustedDuration: string;
      startWeek: number;
      endWeek: number;
      projects?: string[];
      resources?: string[];
    }[];
    totalWeeks: number;
  };
  skillTransfer: SkillTransferResult;
};

// V2 会话存储
export type ProgressData = {
  // phase -> { taskName -> done }
  phases: { [phase: string]: { [taskName: string]: boolean } };
  lastVisitedPhase: string;
  lastVisitedTime: string;
};

// ============ 模块十：就绪度检测 ============

// 就绪度档位
export type ReadinessGrade = "已就绪" | "接近就绪" | "待积累";

// 就绪度检测结果
export type ReadinessResult = {
  lastChecked: string;          // ISO time
  score: number;                // 综合就绪度 0-100
  grade: ReadinessGrade;        // 档位
  abilityAvg: number;          // 能力维度平均分（0-1）
  completionWeight: number;     // 产出物完成率（0-1）
  weakDimensions: string[];    // 薄弱维度列表
  // 三段对比数据（初始自评 → 复评 → 岗位要求）
  dimensionCompare?: {
    name: string;
    initial: number;
    reAssessment: number;
    required: number;
  }[];
  // ===== LLM 阶段三返回的丰富字段（可选，LLM 调用成功时填充）=====
  llmOverallScore?: number;                    // LLM 综合评分
  llmDimensionScores?: {                       // LLM 逐维度评分
    name: string;
    score: number;
    maxScore: number;
    comment: string;
  }[];
  llmStrengths?: string[];                     // 优势
  llmWeaknesses?: string[];                    // 不足
  llmSuggestions?: string[];                   // 改进建议
  llmVerdict?: string;                         // 总结性评语
  llmNextAction?: string;                      // 下一步行动
  llmSource?: "llm" | "rule";                  // 评估来源
};

export type AssessmentHistoryEntry = {
  score: number;
  time: string;       // ISO time
  source: "initial" | "update";
};

export type AssessmentHistory = {
  // skillName -> 历史记录列表（按时间顺序追加）
  [skillName: string]: AssessmentHistoryEntry[];
};

export type SessionData = {
  userInput: {
    major: string;
    targetRole: string;
    existingSkills: string;
    stage: string;
    weeklyHours: string;
    preferredCity: string;
    extraNote: string;
    mode: "direct" | "explore";
    // 路径B
    dislikes: string[];
    rhythm: string;
    // LLM 返回的岗位信息（AI 推荐时才有）
    jobInfo?: {
      matchReason?: string;
      dailyWork?: string;
      coreSkills?: string[];
    };
  };
  assessmentScores: Record<string, number>;
  result: V2Result;
  timestamp: number;
  // ===== 模块七：进度追踪 =====
  progress?: ProgressData;
  // ===== 模块八：能力分数历史 =====
  assessmentHistory?: AssessmentHistory;
  // ===== 模块八：当前能力水平快照（每次更新分数后同步） =====
  currentLevels?: Record<string, number>;
  // ===== 模块十：能力自评复测（时间线完成后的复评） =====
  reAssessment?: Record<string, number>;
  // ===== 模块十：就绪度检测结果 =====
  readiness?: ReadinessResult;
};
