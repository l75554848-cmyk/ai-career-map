"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  STAGE_LABELS,
  HOURS_LABELS,
  type V2Result,
  type GapItem,
  type SessionData,
  type ProgressData,
  type AssessmentHistory,
  type ReadinessResult,
} from "./types";
import {
  initProgress,
  toggleTask,
  getCompletionRate,
  isPhaseComplete,
  findNextIncompletePhase,
  initAssessmentHistory,
  getRadarSeries,
  pushSkillScore,
  isStageAchieved,
  recalcGaps,
  getTaskName,
  getTaskDetail,
  hasTaskDetail,
} from "./lib/progressEngine";
import {
  matchDirection,
  mapAssessmentToSkills,
  calculateGaps,
  generatePersonalizedRoadmap,
  analyzeSkillTransfer,
} from "./lib/ruleEngine";
import { matchJobsWithFallback, getJobInfoByLLM } from "./lib/llm/jobMatch";
import { generateRoadmapWithFallback } from "./lib/llm/roadmapGenerate";
import { reviewReadinessByLLM } from "./lib/llm/readinessReview";
import {
  calculateReadiness,
  getReadinessReport,
  getPercentileRank,
  getWeakDimensionDetails,
} from "./lib/readinessEngine";
import { getJobTemplate, getJobRequiredScores, ALL_JOB_NAMES, matchJobByInput, getJobCandidatesByInput } from "./data/jobTemplates";
import { getDimensionsForJob, COMMON_DIMENSIONS, JOB_SPECIFIC_DIMENSIONS } from "./data/assessmentMapping";
import { getJobDefinition, CATEGORY_LABELS_DEF } from "./data/jobDefinitions";

// 动态导入 ECharts 避免 SSR 问题
const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

// ============ 常量 ============

type Mode = "direct" | "explore";
type Step =
  | "mode-select"
  | "path-a-form"
  | "path-b-step1"
  | "path-b-step2"
  | "path-b-step3"
  | "path-b-result"
  | "assessment"
  | "loading"
  | "result"
  | "example";

const CATEGORY_LABELS: Record<string, string> = {
  core: "核心能力",
  auxiliary: "辅助能力",
  bonus: "加分项",
};

const DISLIKE_OPTIONS = [
  { key: "写代码", label: "写代码", emoji: "💻" },
  { key: "做销售", label: "做销售", emoji: "📊" },
  { key: "写文案", label: "写文案", emoji: "✍️" },
  { key: "做数据分析", label: "做数据分析", emoji: "📈" },
  { key: "做设计", label: "做设计", emoji: "🎨" },
  { key: "与人沟通谈判", label: "与人沟通谈判", emoji: "🤝" },
];

const RHYTHM_OPTIONS = [
  { key: "独立深度工作", label: "独立深度工作", desc: "专注编码、分析、写作" },
  { key: "团队协作", label: "团队协作", desc: "讨论、共创、推动项目" },
  { key: "对外沟通", label: "对外沟通", desc: "客户、用户、合作伙伴" },
  { key: "混合模式", label: "混合模式", desc: "以上都有，灵活切换" },
];

// 自评维度参考标准
const ASSESSMENT_REF: Record<string, { low: string; mid: string; high: string }> = {
  逻辑思维: { low: "难以理解复杂因果关系", mid: "能理解并分析一般逻辑问题", high: "能独立拆解复杂问题并找到关键路径" },
  沟通表达: { low: "表达时经常词不达意", mid: "能清楚表达自己的想法", high: "能清晰地向不同背景的人解释复杂概念" },
  学习能力: { low: "学新东西很慢容易放弃", mid: "有一定自学能力", high: "能快速掌握新领域并动手实践" },
  数据分析: { low: "看到数字就头疼", mid: "能用Excel做基础分析", high: "能用数据支撑观点并发现趋势" },
  团队协作: { low: "更喜欢独自工作", mid: "能在团队中配合完成", high: "能推动团队项目高效完成" },
  抗压能力: { low: "deadline一近就焦虑", mid: "有一定抗压能力", high: "能在高压下保持冷静按时交付" },
};

// Loading 步骤文案
const LOADING_STEPS = [
  "正在分析岗位信息...",
  "正在加载岗位模板...",
  "正在计算你的能力差距...",
  "正在匹配可迁移技能...",
  "正在生成学习路线...",
];

// localStorage key
const STORAGE_KEY = "ai-career-map-session";
const GUIDE_KEY = "ai-career-map-guide-dismissed";
const MAX_SESSIONS = 5;

// 模块十一：首页"我的地图"相对时间（短格式）
function timeAgoShort(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins <= 1 ? "刚刚" : `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  const d = new Date(timestamp);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// ============ 示例数据（英语专业→AI产品经理） ============

const EXAMPLE_RESULT: V2Result = {
  gaps: [
    { name: "产品思维", category: "core", current: 1, target: 4, gap: 3, priority: "high", gapText: "缺乏从0到1的产品设计经验" },
    { name: "PRD撰写", category: "core", current: 1, target: 4, gap: 3, priority: "high", gapText: "未接触过标准化PRD文档" },
    { name: "AI技术理解", category: "core", current: 1, target: 3, gap: 2, priority: "medium", gapText: "对LLM原理和应用边界理解不足" },
    { name: "数据分析", category: "auxiliary", current: 2, target: 3, gap: 1, priority: "low", gapText: "缺乏产品指标体系和数据驱动决策能力" },
    { name: "用户调研", category: "auxiliary", current: 2, target: 3, gap: 1, priority: "low", gapText: "缺乏系统化的调研方法论" },
    { name: "原型设计", category: "auxiliary", current: 1, target: 3, gap: 2, priority: "medium", gapText: "低保真/高保真原型经验不足" },
    { name: "沟通协调", category: "bonus", current: 3, target: 3, gap: 0, priority: "low", gapText: "跨部门协作和技术沟通技巧待提升" },
  ],
  roadmap: {
    phases: [
      { phase: "产品思维入门", goal: "理解AI产品经理的核心职责和日常工作", tasks: ["阅读《俞军产品方法论》前3章", "拆解一个AI产品的PRD（豆包/Kimi）", "撰写一份简易PRD"], related_skills: ["产品思维", "PRD撰写"], defaultDuration: "3周", adjustedDuration: "4周", startWeek: 1, endWeek: 4, projects: ["拆解3个AI产品输出结构化分析文档", "撰写一份完整PRD"], resources: ["《俞军产品方法论》", "《启示录》", "即刻产品社区"] },
      { phase: "AI技术基础", goal: "掌握LLM核心概念，能与技术团队对话", tasks: ["学习Token/Prompt/Fine-tuning原理", "调用LLM API搭建一个简单AI应用", "整理AI产品常见技术方案清单"], related_skills: ["AI技术理解"], defaultDuration: "3周", adjustedDuration: "4周", startWeek: 5, endWeek: 8, projects: ["调用LLM API搭建简单AI应用", "整理AI技术方案清单"], resources: ["Andrej Karpathy: Intro to LLMs", "OpenAI Cookbook", "《大语言模型应用开发实战》"] },
      { phase: "数据与调研", goal: "能独立完成用户调研和数据驱动决策", tasks: ["学习SQL基础（SELECT/JOIN/GROUP BY）", "设计并执行5-8次用户访谈", "用Excel输出调研数据分析报告"], related_skills: ["数据分析", "用户调研"], defaultDuration: "3周", adjustedDuration: "4周", startWeek: 9, endWeek: 12, projects: ["完成5-8次用户访谈", "用Excel输出调研分析报告"], resources: ["《SQL必知必会》", "《用户体验要素》", "dscout用户研究方法"] },
      { phase: "项目实战", goal: "完成一个完整AI产品项目，积累作品集", tasks: ["从0到1设计一个AI产品方案", "用原型工具+简单代码实现MVP", "整理项目文档，准备面试讲述"], related_skills: ["原型设计", "沟通协调", "产品思维", "PRD撰写"], defaultDuration: "4周", adjustedDuration: "5周", startWeek: 13, endWeek: 17, projects: ["从0到1设计AI产品方案", "用原型工具实现MVP"], resources: ["Figma官方教程", "《精益创业》", "Axure原型工具"] },
    ],
    totalWeeks: 17,
  },
  skillTransfer: {
    transferable: [
      { skill: "英语能力", degree: "高", scenario: "能第一时间阅读海外AI产品趋势和前沿论文" },
      { skill: "沟通表达", degree: "高", scenario: "沟通表达是产品经理跨部门协作的核心能力" },
      { skill: "写作", degree: "中", scenario: "用写作能力撰写PRD和产品文案" },
    ],
    needStrengthen: [
      { name: "产品思维", gap: 3, priority: "high" },
      { name: "PRD撰写", gap: 3, priority: "high" },
      { name: "AI技术理解", gap: 2, priority: "medium" },
    ],
    hiddenAdvantage: "英语专业让你能第一时间阅读海外AI产品趋势和前沿论文，在产品视野上有信息差优势",
  },
};

const EXAMPLE_SCORES: Record<string, number> = {
  逻辑思维: 3, 沟通表达: 3, 学习能力: 3, 数据分析: 2, 团队协作: 3, 抗压能力: 2,
  产品直觉: 2, 技术理解力: 1,
};

// ============ localStorage 工具 ============

function loadSessions(): SessionData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch { return []; }
}

function saveSession(session: SessionData) {
  const sessions = loadSessions();
  sessions.unshift(session);
  if (sessions.length > MAX_SESSIONS) sessions.length = MAX_SESSIONS;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function isGuideDismissed(): boolean {
  try { return localStorage.getItem(GUIDE_KEY) === "1"; } catch { return false; }
}

function dismissGuide() {
  try { localStorage.setItem(GUIDE_KEY, "1"); } catch {}
}

// ============ 主组件 ============

export default function Home() {
  const [step, setStep] = useState<Step>("mode-select");
  const [mode, setMode] = useState<Mode>("direct");
  const [loadingStep, setLoadingStep] = useState(0);
  const [guideDismissed, setGuideDismissed] = useState(true); // 默认true，useEffect中检测

  const [sessions, setSessions] = useState<SessionData[]>([]);

  // 路径A表单
  const [major, setMajor] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [existingSkills, setExistingSkills] = useState("");
  const [stage, setStage] = useState("sophomore");
  const [weeklyHours, setWeeklyHours] = useState("10");
  const [preferredCity, setPreferredCity] = useState("");
  const [extraNote, setExtraNote] = useState("");

  // 路径B
  const [exploreMajor, setExploreMajor] = useState("");
  const [exploreSkills, setExploreSkills] = useState("");
  const [dislikes, setDislikes] = useState<string[]>([]);
  const [rhythm, setRhythm] = useState("");
  const [directionResults, setDirectionResults] = useState<{
    jobName: string; reasons: string[]; score: number; direction: string;
    matchReason?: string; dailyWork?: string; coreSkills?: string[];
  }[]>([]);
  const [isExploreLoading, setIsExploreLoading] = useState(false);
  const [exploreSource, setExploreSource] = useState<"llm" | "fallback" | null>(null);
  // 存储用户选中的 LLM 岗位信息（matchReason, dailyWork, coreSkills）
  const [selectedJobInfo, setSelectedJobInfo] = useState<{
    matchReason?: string; dailyWork?: string; coreSkills?: string[];
  } | null>(null);

  // 自评
  const [assessmentScores, setAssessmentScores] = useState<Record<string, number>>({});
  const [assessmentIdx, setAssessmentIdx] = useState(0);
  const [assessmentDimensions, setAssessmentDimensions] = useState<string[]>([...COMMON_DIMENSIONS]);

  // 结果
  const [v2Result, setV2Result] = useState<V2Result | null>(null);
  // 模块十一：移动端默认全部折叠(null)，桌面端默认展开第1个(0)
  const [expandedPhase, setExpandedPhase] = useState<number | null>(
    typeof window !== "undefined" && window.innerWidth < 640 ? null : 0
  );
  const [gapLegendVisible, setGapLegendVisible] = useState(true);
  const resultRef = useRef<HTMLDivElement>(null);

  // 模块七：进度追踪
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  // 标记是否需要恢复滚动到 lastVisitedPhase（仅"继续会话"时为 true，新生成结果不滚动）
  const resumeScrollRef = useRef(false);

  // 模块八：能力分数历史
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentHistory | null>(null);
  const [currentLevels, setCurrentLevels] = useState<Record<string, number>>({});
  // 更新面板状态：以阶段为单位，支持批量评估该阶段关联的所有能力
  const [updatePanelPhase, setUpdatePanelPhase] = useState<string | null>(null);
  const [pendingScores, setPendingScores] = useState<Record<string, number>>({});

  // 模块十：就绪度检测
  const [readinessResult, setReadinessResult] = useState<ReadinessResult | null>(null);
  const [showReadinessReport, setShowReadinessReport] = useState(false);
  // 复评面板：时间线完成后引导用户重新自评
  const [showReAssessment, setShowReAssessment] = useState(false);
  const [reAssessmentScores, setReAssessmentScores] = useState<Record<string, number>>({});

  // 表单错误
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 模块十一：保存到我的地图 + toast
  const [savedToMyMaps, setSavedToMyMaps] = useState(false);
  const [showSaveToast, setShowSaveToast] = useState(false);
  // 模块十一：移动端屏幕宽度检测
  const [isMobile, setIsMobile] = useState(false);

  // 每日回访：能力提升 toast
  const [skillUpToast, setSkillUpToast] = useState<string[] | null>(null);

  // ============ 模块十：就绪度检测触发函数 ============
  // 在用户完成最后阶段全部任务后调用，计算就绪度并弹出报告
  const triggerReadinessReport = useCallback((prog: ProgressData) => {
    const all = loadSessions();
    const sess = all[0];
    if (!sess) return;
    const requiredScores = getJobRequiredScores(sess.userInput.targetRole) ?? {};
    // 优先用复评分数，回退到当前能力水平，再回退到初始自评
    const userScores = sess.reAssessment ?? sess.currentLevels ?? sess.assessmentScores ?? {};
    const rate = getCompletionRate(prog);

    // 1. 先用规则引擎快速算出基础就绪度（秒出）
    let result = calculateReadiness({
      userScores,
      requiredScores,
      taskCompletionRate: rate.percent / 100,
      initialScores: sess.assessmentScores,
    });
    result.llmSource = "rule";
    setReadinessResult(result);
    setShowReadinessReport(true);

    // 保存到 localStorage
    try {
      if (all.length > 0) {
        all[0] = { ...all[0], readiness: result };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      }
    } catch {}

    // 2. 异步调用 LLM 做深度评估，返回后合并到结果中
    (async () => {
      try {
        // 构建 skillRefs
        const skillRefs = Object.entries(requiredScores).map(([name, target]) => ({
          name,
          targetLevel: target,
        }));

        // 构建已完成产出物列表
        const deliverables: { taskName: string; deliverable: string }[] = [];
        const roadmap = sess.result?.roadmap;
        if (roadmap?.phases && sess.progress?.phases) {
          for (const phase of roadmap.phases) {
            const phaseProg = sess.progress.phases[phase.phase];
            if (!phaseProg) continue;
            for (const task of phase.tasks) {
              const taskName = typeof task === "string" ? task : task.name;
              if (phaseProg[taskName] === true) {
                const deliverable = typeof task === "object" ? (task.deliverable || "") : "";
                deliverables.push({ taskName, deliverable });
              }
            }
          }
        }

        console.log("[Readiness LLM] 调用 LLM 就绪度评估，产出物数量:", deliverables.length);

        const llmResult = await reviewReadinessByLLM({
          jobName: sess.userInput.targetRole,
          skillRefs,
          userScores,
          deliverables,
        });
        console.log("[Readiness LLM] LLM 返回:", JSON.stringify(llmResult, null, 2));

        // 合并 LLM 结果到 ReadinessResult
        result = {
          ...result,
          llmOverallScore: llmResult.overallScore,
          llmDimensionScores: llmResult.dimensionScores,
          llmStrengths: llmResult.strengths,
          llmWeaknesses: llmResult.weaknesses,
          llmSuggestions: llmResult.suggestions,
          llmVerdict: llmResult.readinessVerdict,
          llmNextAction: llmResult.nextAction,
          llmSource: "llm",
        };
        setReadinessResult({ ...result });

        // 更新 localStorage
        try {
          const all2 = loadSessions();
          if (all2.length > 0) {
            all2[0] = { ...all2[0], readiness: result };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(all2));
          }
        } catch {}
      } catch (err) {
        console.warn("[Readiness LLM] LLM 就绪度评估失败，使用规则引擎结果:", (err as Error).message);
      }
    })();
  }, []);

  // 首次加载检测
  useEffect(() => {
    setGuideDismissed(isGuideDismissed());
    setSessions(loadSessions());

    // 模块十一：移动端屏幕宽度检测
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // 模块十一：?session= 参数恢复会话
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sessionTs = params.get("session");
    if (!sessionTs) return;
    const all = loadSessions();
    const found = all.find((s) => String(s.timestamp) === sessionTs);
    if (found) {
      handleContinueSession(found);
      // 清除 URL 参数，避免刷新时重复恢复
      window.history.replaceState({}, "", "/");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 模块十一：显式保存到我的地图
  const handleSaveToMyMaps = useCallback(() => {
    if (!v2Result) return;
    const session: SessionData = {
      userInput: {
        major: major || exploreMajor,
        targetRole,
        existingSkills,
        stage,
        weeklyHours,
        preferredCity,
        extraNote,
        mode,
        dislikes,
        rhythm,
      },
      assessmentScores,
      result: v2Result,
      timestamp: Date.now(),
      progress: progress ?? undefined,
      assessmentHistory: assessmentHistory ?? undefined,
      currentLevels,
      reAssessment: reAssessmentScores ?? undefined,
      readiness: readinessResult ?? undefined,
    };
    // upsert: 同岗位+同专业则覆盖
    const sessions = loadSessions();
    const idx = sessions.findIndex(
      (s) =>
        s.userInput.targetRole === session.userInput.targetRole &&
        s.userInput.major === session.userInput.major
    );
    if (idx >= 0) {
      sessions[idx] = session;
    } else {
      sessions.unshift(session);
      if (sessions.length > MAX_SESSIONS) sessions.length = MAX_SESSIONS;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    setSavedToMyMaps(true);
    setShowSaveToast(true);
    setSessions(loadSessions());
    setTimeout(() => setShowSaveToast(false), 2500);
  }, [v2Result, major, exploreMajor, targetRole, existingSkills, stage, weeklyHours, preferredCity, extraNote, mode, dislikes, rhythm, assessmentScores, progress, assessmentHistory, currentLevels, reAssessmentScores, readinessResult]);

  // 结果页：不做任何自动滚动，保持用户当前视口位置
  useEffect(() => {
    if (step === "result" || step === "example") {
      // 不滚动，让用户自己控制视口
    }
  }, [step]);

  // 模块七：进度恢复——也禁用自动滚动
  useEffect(() => {
    if (step !== "result" || !progress) return;
    resumeScrollRef.current = false;
  }, [step, progress]);

  // ============ Memoized radar options ============
  // 模块八：支持三线叠加（初始评估→上次更新→当前水平），并保留目标水平参考线
  const buildRadarOption = useCallback(
    (result: V2Result, history?: AssessmentHistory | null) => {
      // 基础雷达配置
      const radarCfg = {
        shape: "polygon" as const,
        splitNumber: 5,
        radius: "65%",
        axisName: { color: "#0f1729", fontSize: 10 },
        splitArea: {
          areaStyle: { color: ["rgba(99,102,241,0.02)", "rgba(99,102,241,0.04)"] },
        },
        splitLine: { lineStyle: { color: "#e2e8f0" } },
        axisLine: { lineStyle: { color: "#e2e8f0" } },
      };

      // 目标水平参考线（始终存在）
      const targetSeries = {
        value: result.gaps.map((g) => g.target),
        name: "目标水平",
        areaStyle: { color: "rgba(20,184,166,0.05)" },
        lineStyle: { color: "#14b8a6", width: 1.5, type: "dashed" as const },
        itemStyle: { color: "#14b8a6" },
        symbol: "circle",
        symbolSize: 4,
      };

      // 无历史时，退化为"当前水平 + 目标水平"两线
      if (!history) {
        return {
          tooltip: { 
            trigger: "item" as const,
            backgroundColor: "rgba(255,255,255,0.95)",
            borderColor: "#e2e8f0",
            borderWidth: 1,
            textStyle: { fontSize: 11, color: "#0f1729" },
            padding: [6, 10],
            confine: true,
          },
          legend: {
            data: ["当前水平", "目标水平"],
            bottom: 0,
            textStyle: { fontSize: 11, color: "#64748b" },
            itemWidth: 12,
            itemHeight: 8,
          },
          radar: {
            ...radarCfg,
            indicator: result.gaps.map((g) => ({ name: g.name, max: 5 })),
          },
          series: [
            {
              type: "radar" as const,
              data: [
                {
                  value: result.gaps.map((g) => g.current),
                  name: "当前水平",
                  areaStyle: { color: "rgba(99,102,241,0.2)" },
                  lineStyle: { color: "#6366f1", width: 2 },
                  itemStyle: { color: "#6366f1" },
                },
                targetSeries,
              ],
            },
          ],
        };
      }

      // 有历史时，生成三线叠加
      const radarData = getRadarSeries(history, result.gaps);
      const hasUpdateLine = radarData.series.some((s) => s.name === "上次更新");
      const legendData = hasUpdateLine
        ? ["初始评估", "上次更新", "当前水平", "目标水平"]
        : ["初始评估", "当前水平", "目标水平"];

      const seriesData = [
        ...radarData.series.map((s) => ({
          value: s.data,
          name: s.name,
          areaStyle: s.areaStyle as Record<string, unknown>,
          lineStyle: s.lineStyle as Record<string, unknown>,
          symbol: s.symbol || "circle",
          symbolSize: s.symbolSize || 4,
        })),
        targetSeries,
      ];

      return {
        tooltip: {
          trigger: "item" as const,
          backgroundColor: "rgba(255,255,255,0.95)",
          borderColor: "#e2e8f0",
          borderWidth: 1,
          textStyle: { fontSize: 11, color: "#0f1729" },
          padding: [6, 10],
          confine: true,
        },
        legend: {
          data: legendData,
          bottom: 0,
          textStyle: { fontSize: 11, color: "#64748b" },
          itemWidth: 12,
          itemHeight: 8,
        },
        radar: {
          ...radarCfg,
          indicator: radarData.indicators,
        },
        series: [
          {
            type: "radar" as const,
            data: seriesData,
          },
        ],
      };
    },
    []
  );

  const resultRadarOption = useMemo(() => {
    if (!v2Result) return null;
    return buildRadarOption(v2Result, assessmentHistory);
  }, [v2Result, assessmentHistory, buildRadarOption]);

  const exampleRadarOption = useMemo(
    () => buildRadarOption(EXAMPLE_RESULT, null),
    [buildRadarOption]
  );

  // 模块八：阶段任务全部完成后，触发该阶段关联能力的批量评估
  const handleStartPhaseAssessment = useCallback(
    (phase: { phase: string; related_skills?: string[] }) => {
      if (!phase.related_skills || phase.related_skills.length === 0) return;
      // 初始化每个能力的 pending 分数为当前 currentLevels
      const initPending: Record<string, number> = {};
      for (const skill of phase.related_skills) {
        initPending[skill] = currentLevels[skill] ?? 1;
      }
      setPendingScores(initPending);
      setUpdatePanelPhase(phase.phase);
    },
    [currentLevels]
  );

  // ============ 路径A 校验 ============
  const validatePathA = useCallback((): boolean => {
    const e: Record<string, string> = {};
    if (!major.trim()) e.major = "请填写专业背景";
    if (!targetRole.trim()) e.targetRole = "请填写目标岗位";
    if (!existingSkills.trim()) e.existingSkills = "请填写已有技能";
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [major, targetRole, existingSkills]);

  // ============ 路径B 校验 ============
  const validatePathB = useCallback((): boolean => {
    const e: Record<string, string> = {};
    if (!exploreMajor.trim()) e.exploreMajor = "请填写你的专业或感兴趣的领域";
    setErrors(e);
    return Object.keys(e).length === 0;
  }, [exploreMajor]);

  // ============ 路径A 提交 ============
  const handlePathASubmit = useCallback(() => {
    if (!validatePathA()) return;
    // 准备自评维度
    const dims = getDimensionsForJob(targetRole);
    setAssessmentDimensions(dims);
    setAssessmentScores({});
    setAssessmentIdx(0);
    setStep("assessment");
  }, [validatePathA, targetRole]);

  // ============ 路径B 各步骤 ============
  const handlePathBStep1 = useCallback(() => {
    if (!exploreMajor.trim()) {
      setErrors({ exploreMajor: "请填写你的专业或感兴趣的领域" });
      return;
    }
    setErrors({});
    setStep("path-b-step2");
  }, [exploreMajor]);

  const handlePathBStep2 = useCallback(() => {
    setStep("path-b-step3");
  }, []);

  const handlePathBStep3 = useCallback(async () => {
    const skillsList = exploreSkills
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setDirectionResults([]);
    setIsExploreLoading(true);
    setExploreSource(null);
    setStep("path-b-result");

    try {
      const { data, source } = await matchJobsWithFallback(
        {
          major: exploreMajor,
          interests: exploreSkills,
          skills: exploreSkills,
          personality: "",
          dislikes: dislikes.join("、"),
          careerExpectation: extraNote,
        },
        {
          major: exploreMajor,
          dislikes,
          rhythm,
          skills: skillsList,
          extraNote: extraNote,
        }
      );
      setDirectionResults(data.jobs);
      setExploreSource(source);
      console.log("[Explore] 结果来源:", source);
      console.log("[Explore] 岗位数据:", JSON.stringify(data.jobs?.map((j: any) => ({
        jobName: j.jobName,
        matchReason: j.matchReason,
        dailyWork: j.dailyWork,
        coreSkills: j.coreSkills,
      })), null, 2));
    } catch (err) {
      console.error("[Explore] 错误:", err);
    } finally {
      setIsExploreLoading(false);
    }
  }, [exploreMajor, exploreSkills, dislikes, rhythm, extraNote]);

  const handleSelectDirection = useCallback((jobName: string, llmInfo?: {
    matchReason?: string; dailyWork?: string; coreSkills?: string[];
  }) => {
    console.log("[SelectDirection] 选中岗位:", jobName, "LLM信息:", JSON.stringify(llmInfo));
    setTargetRole(jobName);
    setSelectedJobInfo(llmInfo || null);
    // 如果 LLM 返回了 coreSkills，用通用维度 + coreSkills 作为自评维度
    if (llmInfo?.coreSkills && llmInfo.coreSkills.length > 0) {
      const dims = [...COMMON_DIMENSIONS, ...llmInfo.coreSkills.slice(0, 3)];
      setAssessmentDimensions(dims);
    } else {
      const dims = getDimensionsForJob(jobName);
      setAssessmentDimensions(dims);
    }
    setAssessmentScores({});
    setAssessmentIdx(0);
    setStep("assessment");
  }, []);

  // ============ 自评 ============
  const currentDimension = assessmentDimensions[assessmentIdx] || "";

  const handleScoreChange = useCallback((val: number) => {
    setAssessmentScores((prev) => ({ ...prev, [currentDimension]: val }));
  }, [currentDimension]);

  const handleAssessmentNext = useCallback(() => {
    if (assessmentIdx < assessmentDimensions.length - 1) {
      setAssessmentIdx((prev) => prev + 1);
    } else {
      // 自评完成，进入loading
      setStep("loading");
      setLoadingStep(0);
    }
  }, [assessmentIdx, assessmentDimensions.length]);

  const handleAssessmentPrev = useCallback(() => {
    if (assessmentIdx > 0) {
      setAssessmentIdx((prev) => prev - 1);
    }
  }, [assessmentIdx]);

  // ============ 生成结果 ============
  useEffect(() => {
    if (step !== "loading") return;

    let cancelled = false;
    const stepTimer = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 500);

    async function generate() {
      try {
        // 0. Phase 1：获取岗位信息（direct 模式下 selectedJobInfo 为 null，需先调 AI）
        let effectiveJobInfo = selectedJobInfo;
        if (!effectiveJobInfo && targetRole.trim()) {
          console.log("[Phase1] direct 模式，调用 AI 获取岗位信息:", targetRole);
          try {
            effectiveJobInfo = await getJobInfoByLLM(targetRole.trim());
            setSelectedJobInfo(effectiveJobInfo);
            console.log("[Phase1] AI 岗位信息:", JSON.stringify(effectiveJobInfo));
          } catch (err) {
            console.warn("[Phase1] AI 岗位信息获取失败，继续用本地兜底:", (err as Error).message);
          }
        }

        if (cancelled) return;

        // 1. Phase 2：用 LLM 生成路线图（传入岗位的 coreSkills / dailyWork）
        const llmCoreSkills = effectiveJobInfo?.coreSkills || [];
        const llmDailyWork = effectiveJobInfo?.dailyWork || "";

        const { data: llmData, source } = await generateRoadmapWithFallback(
          {
            jobName: targetRole,
            dailyWork: llmDailyWork,
            coreSkills: llmCoreSkills,
            major: major || exploreMajor,
            userSkills: existingSkills,
            hoursPerWeek: weeklyHours,
          },
          {
            jobName: targetRole,
            gaps: [],
            hoursPerWeek: weeklyHours,
          }
        );
        console.log("[Roadmap] 来源:", source);

        if (cancelled) return;

        // 2. 构建 gap items
        // 优先用 LLM 返回的 skillRefs，其次用 coreSkills，最后用模板兜底
        let gapItems: GapItem[] = [];
        let initialLevels: Record<string, number> = {};

        if (llmData.skillRefs && Array.isArray(llmData.skillRefs)) {
          // LLM 返回了 skillRefs，用这些
          for (const ref of llmData.skillRefs) {
            const target = ref.targetLevel || 3;
            // 从自评分数推断当前水平：通用维度直接取，岗位维度默认1
            const current = assessmentScores[ref.name] ?? 2;
            const gap = Math.max(0, target - current);
            initialLevels[ref.name] = current;
            gapItems.push({
              name: ref.name,
              category: "核心技能",
              current,
              target,
              gap,
              priority: gap >= 3 ? "high" : gap === 2 ? "medium" : "low",
              gapText: gap >= 3 ? "差距较大" : gap === 2 ? "需要提升" : gap === 1 ? "接近目标" : "已达目标",
            });
          }
        } else if (llmCoreSkills.length > 0) {
          // 用 LLM 阶段一返回的 coreSkills 构建
          for (const skillName of llmCoreSkills) {
            const current = assessmentScores[skillName] ?? 2;
            const target = 3;
            const gap = Math.max(0, target - current);
            initialLevels[skillName] = current;
            gapItems.push({
              name: skillName,
              category: "核心技能",
              current,
              target,
              gap,
              priority: gap >= 3 ? "high" : gap === 2 ? "medium" : "low",
              gapText: gap >= 3 ? "差距较大" : gap === 2 ? "需要提升" : "接近目标",
            });
          }
        } else {
          // 兜底：规则引擎
          let template = getJobTemplate(targetRole);
          let resolvedRole = targetRole;
          if (!template) {
            const fuzzy = matchJobByInput(targetRole);
            if (fuzzy) {
              resolvedRole = fuzzy.matched;
              template = getJobTemplate(resolvedRole);
            }
          }
          if (template) {
            initialLevels = mapAssessmentToSkills(assessmentScores, resolvedRole);
            const gaps = calculateGaps(template.skills, initialLevels);
            gapItems = gaps.map((g) => ({
              name: g.name,
              category: g.category,
              current: g.currentLevel,
              target: g.targetLevel,
              gap: g.gap,
              priority: g.priority,
              gapText: g.gapDescription,
            }));
          }
        }

        // 3. 构建路线图
        let roadmap;
        if (source === "llm" && llmData.roadmap) {
          // LLM 返回的路线图
          roadmap = {
            phases: (llmData.roadmap || []).map((p: any) => ({
              phase: p.phase || "未命名阶段",
              goal: p.goal || "",
              tasks: (p.tasks || []).map((t: any) =>
                typeof t === "string"
                  ? { name: t }
                  : { name: t.name || "", grossHours: t.grossHours, scope: t.scope, deliverable: t.deliverable }
              ),
              related_skills: p.related_skills || [],
              defaultDuration: p.defaultDuration || "2周",
              adjustedDuration: p.defaultDuration || "2周",
              startWeek: 0,
              endWeek: 0,
              projects: p.projects || [],
              resources: p.resources || [],
            })),
            totalWeeks: (llmData.roadmap || []).reduce((sum: number, p: any) => {
              const m = (p.defaultDuration || "2周").match(/(\d+)/);
              return sum + (m ? parseInt(m[1]) : 2);
            }, 0),
          };
        } else {
          // 规则引擎兜底
          let template = getJobTemplate(targetRole);
          let resolvedRole = targetRole;
          if (!template) {
            const fuzzy = matchJobByInput(targetRole);
            if (fuzzy) {
              resolvedRole = fuzzy.matched;
              template = getJobTemplate(resolvedRole);
            }
          }
          if (template) {
            const gaps = calculateGaps(template.skills, initialLevels);
            roadmap = generatePersonalizedRoadmap(
              template.baseRoadmap,
              gaps,
              parseInt(weeklyHours) || 10
            );
          } else {
            roadmap = { phases: [], totalWeeks: 0 };
          }
        }

        if (cancelled) return;

        // 4. 技能迁移分析
        const userSkills = existingSkills.split(/[,，、;；\n]+/).map((s) => s.trim()).filter(Boolean);
        const skillTransfer = analyzeSkillTransfer(
          userSkills,
          targetRole,
          major || exploreMajor,
          assessmentScores,
          extraNote
        );

        const result: V2Result = { gaps: gapItems, roadmap, skillTransfer };
        setV2Result(result);

        // 5. 初始化进度数据
        const initProg = initProgress(
          roadmap.phases.map((p: any) => ({ phase: p.phase, tasks: p.tasks }))
        );
        setProgress(initProg);

        // 6. 初始化能力分数历史
        const initHistory = initAssessmentHistory(
          gapItems.map((g) => g.name),
          initialLevels
        );
        setAssessmentHistory(initHistory);
        setCurrentLevels(initialLevels);

        // 7. 保存到 localStorage
        console.log("[SaveSession] effectiveJobInfo:", JSON.stringify(effectiveJobInfo));
        saveSession({
          userInput: {
            major: major || exploreMajor,
            targetRole,
            existingSkills,
            stage,
            weeklyHours,
            preferredCity,
            extraNote,
            mode,
            dislikes,
            rhythm,
            jobInfo: effectiveJobInfo || undefined,
          },
          assessmentScores,
          result,
          timestamp: Date.now(),
          progress: initProg,
          assessmentHistory: initHistory,
          currentLevels: initialLevels,
        });
        setSessions(loadSessions());

        clearInterval(stepTimer);
        if (!cancelled) setStep("result");
      } catch (err) {
        console.error("[生成结果] 错误:", err);
        clearInterval(stepTimer);
        if (!cancelled) {
          alert("生成失败，请重试");
          setStep(mode === "direct" ? "path-a-form" : "path-b-result");
        }
      }
    }

    generate();

    return () => {
      cancelled = true;
      clearInterval(stepTimer);
    };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // ============ 继续上次会话 ============
  const handleContinueSession = useCallback((session: SessionData) => {
    const ui = session.userInput;
    setMode(ui.mode);
    setMajor(ui.major);
    setTargetRole(ui.targetRole);
    setExistingSkills(ui.existingSkills);
    setStage(ui.stage);
    setWeeklyHours(ui.weeklyHours);
    setPreferredCity(ui.preferredCity);
    setExtraNote(ui.extraNote);
    setDislikes(ui.dislikes);
    setRhythm(ui.rhythm);
    setAssessmentScores(session.assessmentScores);
    setV2Result(session.result);
    // 恢复模块七 & 模块八状态
    setProgress(session.progress ?? null);
    setAssessmentHistory(session.assessmentHistory ?? null);
    setCurrentLevels(session.currentLevels ?? {});
    // 模块十：恢复就绪度检测结果（不自动弹窗）
    setReadinessResult(session.readiness ?? null);
    // 标记已保存（从我的地图恢复的会话）
    setSavedToMyMaps(true);
    // 标记需要恢复滚动到上次未完成的阶段
    resumeScrollRef.current = true;
    setStep("result");
  }, []);

  // ============ 重置 ============
  const handleReset = useCallback(() => {
    setStep("mode-select");
    setV2Result(null);
    setAssessmentScores({});
    setAssessmentIdx(0);
    setDirectionResults([]);
    setErrors({});
    setExpandedPhase(0);
    setGapLegendVisible(true);
    setProgress(null);
    setAssessmentHistory(null);
    setCurrentLevels({});
    setUpdatePanelPhase(null);
    setPendingScores({});
    setSessions(loadSessions());
  }, []);

  // ============ 获取自评参考文案 ============
  const getRefText = (dim: string, score: number): string => {
    const ref = ASSESSMENT_REF[dim];
    if (ref) {
      if (score <= 2) return `1分=${ref.low}；3分=${ref.mid}；5分=${ref.high}`;
      if (score <= 3) return `1分=${ref.low}；3分=${ref.mid}；5分=${ref.high}`;
      return `1分=${ref.low}；3分=${ref.mid}；5分=${ref.high}`;
    }
    // 岗位相关维度（无预定义参考）
    return "1分=几乎不了解；3分=有基本认知；5分=深入理解并实践过";
  };

  // 模块十一：首页标签切换（创建地图 / 我的地图）
  const [homeTab, setHomeTab] = useState<"create" | "saved">("create");

  // ============ 渲染：首页 mode-select ============
  const renderModeSelect = () => (
    <div className="min-h-screen flex items-start justify-center pt-6 pb-16 px-3 sm:pt-12 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[480px]">
        {/* 首次引导 */}
        {!guideDismissed && (
          <div className="bg-accent/5 border border-accent/20 rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
            <span className="text-sm text-ink">
              第一次用？<button onClick={() => setStep("example")} className="text-accent font-semibold hover:underline">先看看示例输出 →</button>
            </span>
            <button onClick={() => { setGuideDismissed(true); dismissGuide(); }} className="text-muted hover:text-ink text-lg leading-none ml-2">&times;</button>
          </div>
        )}

        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{
            background: "linear-gradient(135deg, #6366f1, #14b8a6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            AI Career Map
          </h1>
          <p className="text-muted text-xs sm:text-sm">AI 驱动的职业能力地图，帮你看清差距、规划路线</p>
        </div>

        {/* 模块十一：标签切换（创建地图 / 我的地图） */}
        {sessions.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-1 bg-bg3 rounded-lg p-1">
              <button
                onClick={() => setHomeTab("create")}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
                  homeTab === "create"
                    ? "bg-white text-accent shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                🎯 创建地图
              </button>
              <button
                onClick={() => setHomeTab("saved")}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${
                  homeTab === "saved"
                    ? "bg-white text-accent shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                📋 我的地图（{sessions.length}）
              </button>
            </div>

            {/* 标签内容 */}
            {homeTab === "saved" && (
              <div className="mt-3 space-y-2">
                {sessions.slice(0, 5).map((s, i) => {
                  const rate = s.progress ? getCompletionRate(s.progress) : { percent: 0 };
                  const grade = s.readiness?.grade;
                  const gradeStyle: Record<string, string> = {
                    "已就绪": "bg-green-100 text-green-700",
                    "接近就绪": "bg-amber-100 text-amber-700",
                    "待积累": "bg-red-100 text-red-700",
                  };
                  return (
                    <button
                      key={i}
                      onClick={() => handleContinueSession(s)}
                      className="w-full text-left bg-bg2 border border-rule rounded-lg p-3 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-semibold text-ink">{s.userInput.targetRole}</span>
                        <div className="flex items-center gap-2">
                          {grade && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${gradeStyle[grade] ?? "bg-bg3 text-muted"}`}>
                              {grade}
                            </span>
                          )}
                          <span className="text-xs text-muted">{timeAgoShort(s.timestamp)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-muted mb-2">{s.userInput.major} · {s.result.roadmap.totalWeeks}周路线</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-bg3 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${rate.percent}%`,
                              background: rate.percent >= 100
                                ? "var(--accent2)"
                                : "linear-gradient(90deg, var(--accent), var(--accent2))",
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-muted font-medium">{rate.percent}%</span>
                      </div>
                    </button>
                  );
                })}
                {sessions.length > 5 && (
                  <Link
                    href="/my-maps"
                    className="block text-center py-2 text-sm text-accent font-semibold hover:underline"
                  >
                    查看全部 →
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {/* 路径选择卡片（仅"创建地图"标签时显示） */}
        {homeTab === "create" && (
        <div className="space-y-3">
          <button
            onClick={() => { setMode("direct"); setStep("path-a-form"); }}
            className="w-full text-left bg-bg2 border border-rule rounded-xl p-5 hover:shadow-lg transition-all hover:border-accent/30"
          >
            <div className="text-base sm:text-lg font-bold text-ink mb-1">🎯 已有目标岗位</div>
            <p className="text-xs sm:text-sm text-muted">你知道想做什么，直接分析能力差距和学习路线</p>
          </button>
          <button
            onClick={() => { setMode("explore"); setStep("path-b-step1"); }}
            className="w-full text-left bg-bg2 border border-rule rounded-xl p-5 hover:shadow-lg transition-all hover:border-accent2/30"
          >
            <div className="text-base sm:text-lg font-bold text-ink mb-1">🧭 不知道做什么</div>
            <p className="text-xs sm:text-sm text-muted">回答几个问题，AI 为你推荐 2-3 个适配方向</p>
          </button>
        </div>
        )}

        {/* 示例入口 */}
        <div className="mt-4 text-center">
          <button onClick={() => setStep("example")} className="text-xs text-muted hover:text-accent transition-colors">
            先看看别人生成的长什么样 →
          </button>
        </div>

        {/* 隐私说明 */}
        <p className="text-[10px] text-muted/60 text-center mt-6">
          你的数据仅保存在本地浏览器中，我们不会上传或存储任何个人信息。
        </p>
      </div>
    </div>
  );

  // ============ 渲染：路径A表单 ============
  const renderPathAForm = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[480px]">
        <button onClick={() => setStep("mode-select")} className="text-sm text-muted hover:text-ink mb-3">&larr; 返回</button>

        <div className="text-center mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-ink mb-1">告诉我你的目标</h2>
          <p className="text-muted text-xs sm:text-sm">3个必填项，帮你精准分析能力差距</p>
        </div>

        <div className="bg-bg2 rounded-xl border border-rule p-4 sm:p-6 shadow-sm">
          {/* 目标岗位 */}
          <div className="mb-4 relative">
            <label className="block text-sm font-semibold text-ink mb-1">
              目标岗位 <span className="text-danger">*</span>
              <span className="text-xs font-normal text-muted ml-2">（支持行业关键词自动匹配，如"法务""开发""AI"等）</span>
            </label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="输入行业名或岗位名，如：法务 / 开发 / AI / 数据"
              list="job-list"
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            <datalist id="job-list">
              {getJobCandidatesByInput(targetRole).map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {errors.targetRole && <p className="text-danger text-xs mt-1">{errors.targetRole}</p>}
            {/* 实时模糊匹配候选 */}
            {(() => {
              const candidates = targetRole.trim() ? getJobCandidatesByInput(targetRole) : [];
              const isExact = targetRole.trim() && ALL_JOB_NAMES.includes(targetRole.trim());
              if (isExact) return null;
              if (candidates.length === 0) {
                if (targetRole.trim()) {
                  return (
                    <div className="mt-2 p-2 rounded-lg border border-danger/30 bg-danger/5">
                      <p className="text-xs text-danger">未找到「{targetRole.trim()}」的直接匹配岗位，已为你推荐相关岗位方向（也可尝试输入行业关键词如：开发/AI/法律/设计/教育…）</p>
                    </div>
                  );
                }
                return null;
              }
              const fuzzy = matchJobByInput(targetRole);
              const autoMatched = fuzzy && fuzzy.matched !== targetRole.trim();
              return (
                <div className="mt-2 p-2 rounded-lg border border-accent/30 bg-accent/5">
                  {autoMatched && (
                    <p className="text-xs text-accent mb-1">💡 智能匹配：「{targetRole.trim()}」→ 匹配到「{fuzzy!.matched}」等{candidates.length}个相关岗位</p>
                  )}
                  <p className="text-xs text-muted mb-1">{autoMatched ? "候选细分岗位（点击填入）：" : "匹配到以下岗位（点击填入）："}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidates.map((name) => (
                      <button
                        key={name}
                        onClick={() => setTargetRole(name)}
                        className="text-xs px-2 py-1 rounded-full bg-white border border-accent/30 text-accent hover:bg-accent hover:text-white transition-colors"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}
            {/* 主流岗位快捷选择（覆盖9大主流领域） */}
            <p className="text-xs text-muted mt-2 mb-1">主流岗位一键选择：</p>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {[
                "前端开发工程师", // IT开发
                "后端开发工程师", // IT开发
                "数据分析师", // 数据
                "AI产品经理", // AI产品
                "运营专员", // 运营
                "UI/UX设计师", // 设计
                "教师/教研", // 教育
                "律师/法务", // 法律
                "财务分析师", // 金融
              ].map((name) => (
                <button
                  key={name}
                  onClick={() => setTargetRole(name)}
                  className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                    targetRole === name ? "bg-accent text-white border-transparent" : "border-rule text-muted hover:border-accent"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* 专业背景 */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              专业背景 <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              placeholder="如：英语专业 / 计算机 / 市场营销"
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            {errors.major && <p className="text-danger text-xs mt-1">{errors.major}</p>}
          </div>

          {/* 已有技能 */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              已有技能 <span className="text-danger">*</span>
            </label>
            <textarea
              value={existingSkills}
              onChange={(e) => setExistingSkills(e.target.value)}
              placeholder="Excel, 基础Python, 英语四六级"
              rows={2}
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[60px]"
            />
            {errors.existingSkills && <p className="text-danger text-xs mt-1">{errors.existingSkills}</p>}
            <p className="text-muted text-xs mt-1">用逗号分隔，帮助更精准地分析你的能力差距</p>
          </div>

          {/* 折叠区 */}
          <details className="mb-6 border border-rule rounded-lg overflow-hidden">
            <summary className="px-4 py-2.5 text-sm font-semibold text-ink cursor-pointer bg-bg2 hover:bg-bg3 transition-colors select-none">
              更多选项（选填）
            </summary>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">当前阶段</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
                >
                  {Object.entries(STAGE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">每周学习时间</label>
                <select
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
                >
                  {Object.entries(HOURS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">期望城市</label>
                <input
                  type="text"
                  value={preferredCity}
                  onChange={(e) => setPreferredCity(e.target.value)}
                  placeholder="如：北京 / 上海 / 成都"
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">补充说明</label>
                <textarea
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  placeholder="其他你想告诉AI的信息"
                  rows={2}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[44px]"
                />
              </div>
            </div>
          </details>

          <button
            onClick={handlePathASubmit}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            开始能力自评 →
          </button>
        </div>
      </div>
    </div>
  );

  // ============ 渲染：路径B Step1 ============
  const renderPathBStep1 = () => {
    const skillTags = exploreSkills.split(/[,，、\s]+/).filter(Boolean);
    return (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[480px]">
        <button onClick={() => setStep("mode-select")} className="text-sm text-muted hover:text-ink mb-3">&larr; 返回</button>

        <div className="text-center mb-6">
          <div className="text-xs text-muted mb-2">探索模式 · 第 1 步</div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">你的专业或感兴趣的领域</h2>
        </div>

        <div className="bg-bg2 rounded-xl border border-rule p-4 sm:p-6 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">专业或感兴趣的领域 <span className="text-danger">*</span></label>
            <input
              type="text"
              value={exploreMajor}
              onChange={(e) => setExploreMajor(e.target.value)}
              placeholder="如：英语专业 / 计算机 / 心理学 / 新闻传播"
              className="w-full px-3 py-3 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            {errors.exploreMajor && <p className="text-danger text-xs mt-2">{errors.exploreMajor}</p>}
            <p className="text-muted text-xs mt-2">填你学的专业，或者感兴趣的领域都行</p>
          </div>

          <div className="mb-2">
            <label className="block text-sm font-semibold text-ink mb-1">
              你已掌握的技能 <span className="text-muted font-normal">（选填，用逗号或空格分隔）</span>
            </label>
            <input
              type="text"
              value={exploreSkills}
              onChange={(e) => setExploreSkills(e.target.value)}
              placeholder="如：Excel, Python, SQL, 数据分析, 文案写作"
              className="w-full px-3 py-3 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            {skillTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skillTags.map((tag, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <p className="text-muted text-xs mt-2">填写你会的技能，帮我们更精准匹配适合你的岗位</p>
          </div>

          <button
            onClick={handlePathBStep1}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm mt-6 transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            下一步 →
          </button>
        </div>
      </div>
    </div>
  );
  };

  // ============ 渲染：路径B Step2 ============
  const renderPathBStep2 = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[520px]">
        <button onClick={() => setStep("path-b-step1")} className="text-sm text-muted hover:text-ink mb-3">&larr; 上一步</button>

        <div className="text-center mb-6">
          <div className="text-xs text-muted mb-2">探索模式 · 第 2 步</div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">以下工作类型你最不想做的是？</h2>
          <p className="text-xs text-muted mt-1">可多选，帮助我们排除不适合你的方向</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {DISLIKE_OPTIONS.map((opt) => {
            const active = dislikes.includes(opt.key);
            return (
              <button
                key={opt.key}
                onClick={() => {
                  setDislikes((prev) =>
                    prev.includes(opt.key) ? prev.filter((k) => k !== opt.key) : [...prev, opt.key]
                  );
                }}
                className={`text-left bg-bg2 border rounded-xl p-4 transition-all hover:shadow-md ${
                  active ? "border-danger ring-2 ring-danger/20 bg-danger/5" : "border-rule"
                }`}
              >
                <div className="text-2xl mb-1">{opt.emoji}</div>
                <div className="text-sm font-semibold text-ink">{opt.label}</div>
                {active && <div className="text-xs text-danger mt-1">已排除</div>}
              </button>
            );
          })}
        </div>

        <button
          onClick={handlePathBStep2}
          className="w-full py-3 rounded-lg text-white font-semibold text-sm mt-6 transition-opacity hover:opacity-90 active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
        >
          下一步 →
        </button>
      </div>
    </div>
  );

  // ============ 渲染：路径B Step3 ============
  const renderPathBStep3 = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[520px]">
        <button onClick={() => setStep("path-b-step2")} className="text-sm text-muted hover:text-ink mb-3">&larr; 上一步</button>

        <div className="text-center mb-6">
          <div className="text-xs text-muted mb-2">探索模式 · 第 3 步</div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">你更喜欢哪种工作节奏？</h2>
          <p className="text-xs text-muted mt-1">单选，帮助我们匹配最适合你的方向</p>
        </div>

        <div className="space-y-3">
          {RHYTHM_OPTIONS.map((opt) => {
            const active = rhythm === opt.key;
            return (
              <button
                key={opt.key}
                onClick={() => setRhythm(opt.key)}
                className={`w-full text-left bg-bg2 border rounded-xl p-4 transition-all hover:shadow-md ${
                  active ? "border-accent ring-2 ring-accent/20" : "border-rule"
                }`}
              >
                <div className="text-sm font-semibold text-ink">{opt.label}</div>
                <div className="text-xs text-muted mt-0.5">{opt.desc}</div>
                {active && <div className="text-xs text-accent mt-1">已选择</div>}
              </button>
            );
          })}
        </div>

        <button
          onClick={handlePathBStep3}
          className="w-full py-3 rounded-lg text-white font-semibold text-sm mt-6 transition-opacity hover:opacity-90 active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          disabled={!rhythm}
        >
          {rhythm ? "为我推荐方向 →" : "请先选择一种节奏"}
        </button>
      </div>
    </div>
  );

  // ============ 渲染：路径B推荐结果 ============
  const renderPathBResult = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[520px]">
        <button onClick={() => setStep("path-b-step3")} className="text-sm text-muted hover:text-ink mb-3">&larr; 重新选择</button>

        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">为你推荐以下方向</h2>
          <p className="text-xs text-muted mt-1">选择一个感兴趣的方向，进入能力自评</p>
          {exploreSource && (
            <p className="text-xs mt-2" style={{ color: exploreSource === "llm" ? "#14b8a6" : "#9ca3af" }}>
              {exploreSource === "llm" ? "✨ AI 智能匹配" : "📋 规则引擎匹配"}
            </p>
          )}
        </div>

        {isExploreLoading && (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-muted">AI 正在为你分析最合适的岗位方向...</p>
          </div>
        )}

        {!isExploreLoading && directionResults.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm text-muted">暂无推荐结果，请返回重试</p>
          </div>
        )}

        <div className="space-y-3">
          {directionResults.map((dir, i) => {
            const def = getJobDefinition(dir.jobName);
            // LLM 返回的岗位信息优先，本地数据库兜底
            const brief = dir.matchReason || def.brief;
            const dailyWork = dir.dailyWork || "";
            const coreSkills = dir.coreSkills || [];
            const hasLLMInfo = dailyWork || coreSkills.length > 0;
            const directionStyles: Record<string, string> = {
              "专业核心": "bg-accent/15 text-accent border-accent/30",
              "交叉探索": "bg-emerald-100 text-emerald-700 border-emerald-200",
              "技能迁移": "bg-amber-100 text-amber-700 border-amber-200",
            };
            const directionStyle = directionStyles[dir.direction] || "bg-gray-100 text-gray-700 border-gray-200";
            
            return (
              <div
                key={dir.jobName}
                className="bg-bg2 border border-rule rounded-xl p-4 hover:shadow-md transition-shadow fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-ink">{dir.jobName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${directionStyle}`}>
                      {dir.direction}
                    </span>
                  </div>
                  <span className="text-xs text-accent2 font-semibold">匹配度 #{i + 1}</span>
                </div>
                {/* 岗位简介：LLM 优先，本地兜底 */}
                <p className="text-xs text-ink leading-relaxed mb-2">📌 {brief}</p>
                {/* LLM 返回的日常工作和核心技能 */}
                {hasLLMInfo ? (
                  <details className="mb-3">
                    <summary className="text-xs text-accent cursor-pointer hover:underline">查看岗位详情</summary>
                    <div className="mt-1.5 space-y-1.5 pl-1">
                      {dailyWork && (
                        <p className="text-xs text-muted leading-relaxed">💼 {dailyWork}</p>
                      )}
                      {coreSkills.length > 0 && (
                        <p className="text-xs text-muted leading-relaxed">🛠 核心技能：{coreSkills.join("、")}</p>
                      )}
                    </div>
                  </details>
                ) : (
                  <details className="mb-3">
                    <summary className="text-xs text-accent cursor-pointer hover:underline">查看核心职责</summary>
                    <ul className="mt-1.5 space-y-0.5 pl-1">
                      {def.responsibilities.map((r, j) => (
                        <li key={j} className="text-xs text-muted leading-relaxed">• {r}</li>
                      ))}
                    </ul>
                  </details>
                )}
                {/* 匹配理由 */}
                <div className="space-y-1 mb-3">
                  {dir.reasons.map((r, j) => (
                    <p key={j} className="text-xs text-muted leading-relaxed">✓ {r}</p>
                  ))}
                </div>
                <button
                  onClick={() => handleSelectDirection(dir.jobName, {
                    matchReason: dir.matchReason,
                    dailyWork: dir.dailyWork,
                    coreSkills: dir.coreSkills,
                  })}
                  className="w-full py-2 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
                >
                  选这个
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ============ 渲染：能力自评 ============
  const renderAssessment = () => {
    const score = assessmentScores[currentDimension] || 3;
    const isJobSpecific = !COMMON_DIMENSIONS.includes(currentDimension as typeof COMMON_DIMENSIONS[number]);
    const progress = ((assessmentIdx + 1) / assessmentDimensions.length) * 100;

    return (
      <div className="min-h-screen flex items-center justify-center px-3 sm:px-4">
        <div className="w-full max-w-[480px]">
          {/* 进度条 */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted">能力自评</span>
              <span className="text-xs text-muted">{assessmentIdx + 1} / {assessmentDimensions.length}</span>
            </div>
            <div className="w-full h-2 bg-bg3 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progress}%`,
                  background: "linear-gradient(135deg, #6366f1, #14b8a6)",
                }}
              />
            </div>
            {/* 8段进度指示 */}
            <div className="flex justify-between mt-1">
              {assessmentDimensions.map((_, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i <= assessmentIdx ? "bg-accent" : "bg-bg3"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 维度名称 */}
          <div className="text-center mb-6">
            {isJobSpecific && (
              <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-accent2/10 text-accent2 mb-2">
                {targetRole}专属维度
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">{currentDimension}</h2>
          </div>

          {/* 分数展示 */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-accent/20 mb-2">
              <span className="text-4xl font-bold text-accent">{score}</span>
            </div>
            <p className="text-sm text-muted">1 = 很弱 → 5 = 很强</p>
          </div>

          {/* 滑动条 */}
          <div className="px-4 mb-6">
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={score}
              onChange={(e) => handleScoreChange(parseInt(e.target.value))}
              className="w-full h-2 bg-bg3 rounded-full appearance-none cursor-pointer accent-accent"
            />
            <div className="flex justify-between mt-1">
              {[1, 2, 3, 4, 5].map((v) => (
                <span key={v} className={`text-xs ${score === v ? "text-accent font-bold" : "text-muted"}`}>{v}</span>
              ))}
            </div>
          </div>

          {/* 参考标准 */}
          <div className="bg-bg3 rounded-lg p-3 mb-8">
            <p className="text-xs text-muted leading-relaxed">
              📖 参考标准：{getRefText(currentDimension, score)}
            </p>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button
              onClick={handleAssessmentPrev}
              disabled={assessmentIdx === 0}
              className={`flex-1 py-3 rounded-lg text-sm font-semibold transition-colors ${
                assessmentIdx === 0 ? "bg-bg3 text-muted cursor-not-allowed" : "bg-bg2 border border-rule text-ink hover:bg-bg3"
              }`}
            >
              上一题
            </button>
            <button
              onClick={handleAssessmentNext}
              className="flex-1 py-3 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
            >
              {assessmentIdx < assessmentDimensions.length - 1 ? "下一题" : "生成能力地图 →"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============ 渲染：Loading ============
  const renderLoading = () => (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center w-full max-w-[320px]">
        {/* 进度条 */}
        <div className="w-full h-2 bg-bg3 rounded-full overflow-hidden mb-4">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((loadingStep + 1) / LOADING_STEPS.length) * 100}%`,
              background: "linear-gradient(135deg, #6366f1, #14b8a6)",
            }}
          />
        </div>
        <div className="w-12 h-12 border-4 border-bg3 border-t-accent rounded-full mx-auto mb-4 spinner" />
        <p className="text-muted text-sm mb-2">预计 2-3 秒</p>
        <p className="text-accent text-sm font-medium">{LOADING_STEPS[loadingStep]}</p>
      </div>
    </div>
  );

  // ============ 渲染：结果页 ============
  const renderResult = (result: V2Result, isExample: boolean) => {
    const gapsWithGap = result.gaps.filter((g) => g.gap > 0);
    const avgGap = gapsWithGap.length > 0
      ? (gapsWithGap.reduce((s, g) => s + g.gap, 0) / gapsWithGap.length).toFixed(1)
      : "0";

    const radarOption = isExample ? exampleRadarOption : resultRadarOption;
    if (!radarOption) return null;

    const st = isExample ? { major: "英语专业", targetRole: "AI产品经理" } : { major: major || exploreMajor, targetRole };

    return (
      <div ref={resultRef} className="min-h-screen pb-16 px-3 sm:pb-20 sm:px-4 pt-4 sm:pt-8">
        <div className="max-w-[900px] mx-auto">
          {/* 返回主页按钮 */}
          <button
            onClick={() => { setStep("mode-select"); }}
            className="flex items-center gap-1 text-sm text-muted hover:text-accent transition-colors mb-3"
          >
            <span className="text-base">←</span> 返回主页
          </button>

          {/* 示例 banner */}
          {isExample && (
            <div className="bg-accent3/10 border border-accent3/20 rounded-lg px-4 py-3 mb-4 text-center">
              <span className="text-sm text-ink">这是示例输出，你的结果会根据你的背景个性化生成</span>
            </div>
          )}

          <div className="text-center mb-4 sm:mb-6 fade-in-up">
            <h2 className="text-lg sm:text-xl font-bold text-accent mb-1">
              你的 {st.targetRole} 能力地图
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              基于：{st.major} · 目标 {st.targetRole}
            </p>
          </div>

          {/* 岗位定义卡片 */}
          {(() => {
            const def = getJobDefinition(st.targetRole);
            // LLM 返回的岗位信息优先，本地数据库兜底
            const llmInfo = selectedJobInfo || sessions[0]?.userInput?.jobInfo || null;
            console.log("[ResultPage] 岗位卡片 llmInfo:", JSON.stringify(llmInfo), "selectedJobInfo:", JSON.stringify(selectedJobInfo), "session jobInfo:", JSON.stringify(sessions[0]?.userInput?.jobInfo));
            const brief = llmInfo?.matchReason || def.brief;
            const dailyWork = llmInfo?.dailyWork || "";
            const coreSkills = llmInfo?.coreSkills || [];
            const hasLLMInfo = dailyWork || coreSkills.length > 0;
            return (
              <div className="bg-bg2 border border-rule rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "50ms" }}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
                    {CATEGORY_LABELS_DEF[def.category] || def.category}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-muted leading-relaxed mb-2">
                  {brief}
                </p>
                {hasLLMInfo ? (
                  <div className="border-t border-rule pt-2 space-y-1.5">
                    {dailyWork && (
                      <p className="text-xs sm:text-sm text-ink leading-relaxed">💼 {dailyWork}</p>
                    )}
                    {coreSkills.length > 0 && (
                      <p className="text-xs sm:text-sm text-ink leading-relaxed">🛠 核心技能：{coreSkills.join("、")}</p>
                    )}
                  </div>
                ) : (
                  <div className="border-t border-rule pt-2">
                    <div className="text-xs text-muted mb-1.5">核心职责：</div>
                    <ul className="space-y-1">
                      {def.responsibilities.map((r, i) => (
                        <li key={i} className="text-xs sm:text-sm text-ink flex items-start gap-1.5">
                          <span className="text-accent mt-0.5 shrink-0">·</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })()}

          {/* 统计摘要 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "100ms" }}>
            {[
              { label: "能力项", value: result.gaps.length },
              { label: "有差距项", value: gapsWithGap.length },
              { label: "平均差距", value: avgGap },
              { label: "预计周期", value: `${result.roadmap.totalWeeks}周` },
            ].map((stat) => (
              <div key={stat.label} className="bg-bg2 border border-rule rounded-lg p-2 sm:p-3 text-center">
                <div className="text-xl sm:text-2xl font-bold text-accent">{stat.value}</div>
                <div className="text-xs text-muted">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* 组件一：能力雷达图（模块八：三线叠加展示成长轨迹） */}
          <div className="bg-bg2 border border-rule rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "200ms" }}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-ink">能力雷达图</h3>
                {assessmentHistory && !isExample && (
                  <span className="text-[10px] text-muted">完成阶段任务后可评估能力提升</span>
                )}
              </div>
              <ReactECharts
                option={radarOption}
                style={{ height: 280, width: "100%" }}
                notMerge={true}
              />
            </div>

          {/* 组件二：技能迁移分析 */}
          <div className="bg-bg2 border border-rule rounded-lg p-4 sm:p-6 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "250ms" }}>
            <h3 className="text-sm font-semibold text-ink mb-4">技能迁移分析</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 可迁移能力 */}
              <div className="border-2 border-green-400/40 rounded-lg p-3 bg-green-50/30">
                <div className="text-xs font-bold text-green-700 mb-2">可迁移能力</div>
                {result.skillTransfer.transferable.length > 0 ? (
                  <div className="space-y-2">
                    {result.skillTransfer.transferable.map((t, i) => (
                      <div key={i}>
                        <div className="flex items-center gap-1 mb-0.5">
                          <span className="text-sm font-semibold text-ink">{t.skill}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                            t.degree === "高" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                          }`}>{t.degree}迁移</span>
                        </div>
                        <p className="text-xs text-muted leading-relaxed">{t.scenario}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">暂无高迁移度技能</p>
                )}
              </div>

              {/* 需补强能力 */}
              <div className="border-2 border-red-400/40 rounded-lg p-3 bg-red-50/30">
                <div className="text-xs font-bold text-red-700 mb-2">需补强能力</div>
                {result.skillTransfer.needStrengthen.length > 0 ? (
                  <div className="space-y-2">
                    {result.skillTransfer.needStrengthen.map((n, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-sm text-ink">{n.name}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                          n.priority === "high" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                        }`}>差距 {n.gap}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">差距较小，继续保持</p>
                )}
              </div>

              {/* 隐藏优势 */}
              <div className="border-2 border-yellow-400/40 rounded-lg p-3 bg-yellow-50/30">
                <div className="text-xs font-bold text-yellow-700 mb-2">隐藏优势</div>
                <p className="text-sm text-ink leading-relaxed">{result.skillTransfer.hiddenAdvantage}</p>
              </div>
            </div>
          </div>

          {/* 组件三：缺口清单 */}
          <div className="bg-bg2 border border-rule rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "300ms" }}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-ink">缺口清单</h3>
                {gapLegendVisible && (
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-sm bg-danger inline-block" />高</span>
                    <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-sm bg-accent3 inline-block" />中</span>
                    <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-sm bg-muted/30 inline-block" />低</span>
                    <button onClick={() => setGapLegendVisible(false)} className="text-xs text-muted hover:text-ink">&times;</button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {gapsWithGap.map((gap, i) => {
                  const priorityColor = gap.priority === "high" ? "#ef4444" : gap.priority === "medium" ? "#f59e0b" : "#64748b30";
                  return (
                    <div
                      key={gap.name}
                      className="border border-rule rounded-lg p-3 fade-in-up"
                      style={{ animationDelay: `${(i + 3) * 60}ms`, borderLeftColor: priorityColor, borderLeftWidth: 4 }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-ink">{gap.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-bg3 text-muted">{CATEGORY_LABELS[gap.category] || gap.category}</span>
                          <span className="text-xs font-bold" style={{ color: priorityColor }}>
                            {gap.priority === "high" ? "高优先" : gap.priority === "medium" ? "中优先" : "低优先"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted w-14 shrink-0">当前 L{gap.current}</span>
                        <div className="flex-1 h-2 bg-bg3 rounded-full overflow-hidden">
                          <div className="h-full rounded-full skill-bar-fill" style={{ width: `${(gap.current / 5) * 100}%`, background: "#6366f1" }} />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-muted w-14 shrink-0">目标 L{gap.target}</span>
                        <div className="flex-1 h-2 bg-bg3 rounded-full overflow-hidden">
                          <div className="h-full rounded-full skill-bar-fill" style={{ width: `${(gap.target / 5) * 100}%`, background: "#14b8a6" }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted leading-relaxed">{gap.gapText}</p>
                        <span className="text-sm font-bold text-accent shrink-0 ml-2">+{gap.gap}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
          </div>

          {/* 组件三：学习时间线（模块七：进度追踪） */}
          <div
            ref={timelineRef}
            className="bg-bg2 border border-rule rounded-lg p-4 sm:p-6 mb-4 sm:mb-6 fade-in-up"
            style={{ animationDelay: "400ms" }}
          >
            <h3 className="text-sm font-semibold text-ink mb-1">{result.roadmap.totalWeeks}周学习时间线</h3>
            <p className="text-xs text-muted mb-2">
              {progress ? "勾选任务以记录进度，点击阶段可展开详情" : "点击每个阶段查看具体任务"}
            </p>

            {/* 模块十：年级适配提示 */}
            {!isExample && (() => {
              const hints: Record<string, { text: string; desc: string }> = {
                freshman: { text: "能力积累期", desc: "重点是搭好基础框架，求职是大二暑假及之后的事，不用急" },
                sophomore: { text: "基础能力期", desc: "完成后可选择深化训练或尝试日常实习" },
                junior: { text: "可实习水平", desc: "建议完成后直接开始投递暑期/日常实习" },
                senior: { text: "秋招/春招冲刺", desc: "建议配合投递同步进行" },
                grad: { text: "求职冲刺期", desc: "建议完成后直接进入秋招/春招投递" },
                work0: { text: "应届求职期", desc: "建议配合投递同步进行，作品集优先级最高" },
                work1: { text: "1-2年经验", desc: "建议针对薄弱维度补强后投递正式岗位" },
                work3: { text: "3-5年经验", desc: "建议结合过往经验直接投递中高级岗位" },
              };
              const h = hints[stage];
              if (!h) return null;
              return (
                <div className="text-xs text-muted/80 mb-4 px-3 py-2 rounded-md bg-bg3/60 border border-rule/50">
                  当前阶段定位：<strong className="text-accent">{h.text}</strong> — {h.desc}
                </div>
              );
            })()}

            {/* 模块七：整体进度条 */}
            {progress && (() => {
              const rate = getCompletionRate(progress);
              const allDone = rate.percent >= 100;
              return (
                <div className={`mb-4 rounded-lg p-3 ${allDone ? "bg-green-50 border border-green-200" : "bg-bg3"}`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-ink">
                      {allDone ? "🎉 计划已全部完成" : `你已完成 ${rate.completed}/${rate.total} 项任务`}
                    </span>
                    <div className="flex items-center gap-2">
                      {/* 模块十：就绪度按钮（手动触发） */}
                      {(allDone || readinessResult) && !isExample && (
                        <button
                          onClick={() => {
                            if (readinessResult) {
                              setShowReadinessReport(true);
                            } else {
                              // 检测是否已有复评，没有则先引导复评
                              const sessions = loadSessions();
                              const hasReAssessment = !!sessions[0]?.reAssessment;
                              if (!hasReAssessment) {
                                setShowReAssessment(true);
                              } else {
                                triggerReadinessReport(progress);
                              }
                            }
                          }}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-accent/15 text-accent font-semibold hover:bg-accent/25 transition-colors"
                        >
                          {readinessResult ? `📊 就绪度 ${readinessResult.score}%` : "📊 就绪度检测"}
                        </button>
                      )}
                      <span className="text-xs font-bold text-accent">{rate.percent}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${rate.percent}%`,
                        background: allDone
                          ? "linear-gradient(90deg, #22c55e, #14b8a6)"
                          : "linear-gradient(90deg, #6366f1, #14b8a6)",
                      }}
                    />
                  </div>
                </div>
              );
            })()}

            <div className="relative pl-8">
              <div
                className="absolute left-[7px] top-2 bottom-2 w-0.5"
                style={{ background: "linear-gradient(to bottom, #6366f1, #14b8a6)" }}
              />

              {result.roadmap.phases.map((phase, i) => {
                // 模块十一：移动端默认全部折叠（expandedPhase初始null），桌面端默认展开第1个
                const isExpanded = expandedPhase === i;
                const phaseComplete = progress
                  ? isPhaseComplete(progress, phase.phase, phase.tasks)
                  : false;
                const isCurrent = progress
                  ? progress.lastVisitedPhase === phase.phase
                  : false;
                // 模块十：最后阶段用青绿色节点区分"终点/里程碑"
                const isLastPhase = i === result.roadmap.phases.length - 1;
                const achieved = progress && v2Result
                  ? isStageAchieved(phase, v2Result.gaps)
                  : false;

                return (
                  <div
                    key={i}
                    data-phase={phase.phase}
                    className={`relative mb-6 last:mb-0 fade-in-up rounded-lg transition-all ${
                      isCurrent ? "ring-2 ring-accent/40 bg-accent/5" : ""
                    } ${phaseComplete ? "bg-green-50/40" : ""}`}
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div
                      className={`absolute -left-8 top-1 w-[18px] h-[18px] rounded-full border-[3px] z-10 transition-colors ${
                        phaseComplete
                          ? "border-green-500 bg-green-500"
                          : isCurrent
                          ? isLastPhase
                            ? "border-teal-500 bg-teal-500"
                            : "border-accent bg-accent"
                          : isLastPhase
                          ? "border-teal-500 bg-white"
                          : "border-accent bg-white"
                      }`}
                    />

                    <div
                      className="cursor-pointer p-2 -m-2 rounded"
                      onClick={() => setExpandedPhase(isExpanded ? null : i)}
                    >
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <span className="text-xs font-bold text-accent uppercase tracking-wider">
                          {phase.adjustedDuration}
                        </span>
                        <span className="text-xs text-muted">第{phase.startWeek}-{phase.endWeek}周</span>
                        {achieved && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">
                            已达成
                          </span>
                        )}
                        {isCurrent && !phaseComplete && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/15 text-accent font-semibold">
                            当前
                          </span>
                        )}
                        {phaseComplete && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">
                            已完成
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-ink">{phase.phase}</div>
                      <div className="text-xs text-muted mt-0.5">{phase.goal}</div>
                      {/* 模块十：最后阶段提示 */}
                      {isLastPhase && !phaseComplete && (
                        <div className="text-[10px] text-teal-600 mt-1 flex items-center gap-1">
                          <span>📊</span> 完成后可生成就绪度报告
                        </div>
                      )}

                      {/* 关联能力标签 */}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {phase.related_skills.map((s) => (
                          <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent">{s}</span>
                        ))}
                      </div>

                      <span className="text-xs text-accent mt-1 inline-block">
                        {isExpanded ? "收起 ▲" : "展开 ▼"}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="mt-2 ml-0 space-y-3">
                        {/* 学习任务（模块七：勾选 + 完成态 + 模块九：颗粒度细化） */}
                        <div className="space-y-1.5">
                          {phase.tasks.map((task, j) => {
                            const detail = getTaskDetail(task);
                            const taskName = detail.name;
                            const checked = progress?.phases?.[phase.phase]?.[taskName] === true;
                            const showDetail = hasTaskDetail(task);
                            return (
                              <div
                                key={j}
                                className={`fade-in-up rounded-md border transition-colors ${
                                  showDetail
                                    ? "border-rule/60 bg-bg3/30"
                                    : "border-transparent hover:bg-bg3/40"
                                } ${checked ? "opacity-70" : ""}`}
                                style={{ animationDelay: `${j * 60}ms` }}
                              >
                                <div className="flex items-start gap-2 text-sm px-1 py-1">
                                  {progress ? (
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        if (!progress) return;
                                        setProgress((prev) => {
                                          if (!prev) return prev;
                                          const next = toggleTask(prev, phase.phase, taskName);
                                          // 同步保存到 localStorage（覆盖最近一条 session）
                                          try {
                                            const all = loadSessions();
                                            if (all.length > 0) {
                                              all[0] = {
                                                ...all[0],
                                                progress: next,
                                                timestamp: all[0].timestamp,
                                              };
                                              localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
                                            }
                                          } catch {}

                                          // ===== 每日回访：勾选任务时自动+1关联能力 =====
                                          const willCheck = !checked;
                                          if (willCheck && assessmentHistory && phase.related_skills && phase.related_skills.length > 0) {
                                            // 计算每个关联能力是否还能+1（不超过 target 和 5）
                                            const improved: string[] = [];
                                            const updatedLevels: Record<string, number> = { ...currentLevels };
                                            let updatedHistory = assessmentHistory;

                                            for (const skillName of phase.related_skills) {
                                              const currentVal = currentLevels[skillName] ?? 1;
                                              const gapItem = v2Result?.gaps.find((g) => g.name === skillName);
                                              const targetVal = gapItem?.target ?? 5;
                                              if (currentVal < 5 && currentVal < targetVal) {
                                                const newVal = currentVal + 1;
                                                updatedLevels[skillName] = newVal;
                                                updatedHistory = pushSkillScore(updatedHistory, skillName, newVal);
                                                improved.push(skillName);
                                              }
                                            }

                                            if (improved.length > 0) {
                                              // 批量更新 state
                                              setCurrentLevels(updatedLevels);
                                              setAssessmentHistory(updatedHistory);
                                              // 重算 gaps（驱动雷达图刷新）
                                              if (v2Result) {
                                                const nextGaps = recalcGaps(v2Result.gaps, updatedLevels);
                                                setV2Result({ ...v2Result, gaps: nextGaps });
                                              }
                                              // 同步到 localStorage
                                              try {
                                                const all = loadSessions();
                                                if (all.length > 0) {
                                                  all[0] = {
                                                    ...all[0],
                                                    currentLevels: updatedLevels,
                                                    assessmentHistory: updatedHistory,
                                                    result: v2Result ? { ...v2Result, gaps: recalcGaps(v2Result.gaps, updatedLevels) } : all[0].result,
                                                    timestamp: all[0].timestamp,
                                                  };
                                                  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
                                                }
                                              } catch {}
                                              // 弹出提升提示
                                              setSkillUpToast(improved);
                                              setTimeout(() => setSkillUpToast(null), 3000);
                                            }
                                          }

                                          // 模块十：完成最后阶段全部任务后触发挥就绪度检测
                                          const isLastPhase = i === result.roadmap.phases.length - 1;
                                          const willCompletePhase = !checked;
                                          if (isLastPhase && willCompletePhase && isPhaseComplete(next, phase.phase, phase.tasks)) {
                                            // 检测是否已有复评，没有则先引导复评
                                            const sessions = loadSessions();
                                            const hasReAssessment = !!sessions[0]?.reAssessment;
                                            if (!hasReAssessment) {
                                              setShowReAssessment(true);
                                            } else {
                                              triggerReadinessReport(next);
                                            }
                                          }
                                          return next;
                                        });
                                      }}
                                      onClick={(e) => e.stopPropagation()}
                                      className="mt-0.5 w-4 h-4 accent-accent shrink-0"
                                    />
                                  ) : (
                                    <span className="w-5 h-5 rounded-md bg-bg3 flex items-center justify-center text-xs text-muted shrink-0 mt-0.5">
                                      {j + 1}
                                    </span>
                                  )}
                                  <span
                                    className={`flex-1 ${
                                      checked ? "line-through text-green-600" : "text-ink"
                                    }`}
                                  >
                                    {taskName}
                                  </span>
                                  {/* 模块九：耗时标签 */}
                                  {detail.hours !== null && (
                                    <span className="mt-0.5 shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 border border-amber-200/50 font-medium">
                                      {detail.hours}h
                                    </span>
                                  )}
                                </div>
                                {/* 模块九：任务详情（范围 + 产出物）直接呈现，不用按钮 */}
                                {showDetail && (detail.scope || detail.deliverable) && (
                                  <div className="ml-6 mr-1 mb-1.5 mt-0.5 pl-2 border-l-2 border-accent/20 space-y-0.5">
                                    {detail.scope && (
                                      <div className="text-[11px] leading-relaxed text-muted">
                                        <span className="font-semibold text-muted/80">📚 范围：</span>
                                        {detail.scope}
                                      </div>
                                    )}
                                    {detail.deliverable && (
                                      <div className="text-[11px] leading-relaxed text-teal-700">
                                        <span className="font-semibold text-teal-600/80">✨ 产出：</span>
                                        {detail.deliverable}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* 推荐项目和资源 */}
                        {(phase.projects?.length || phase.resources?.length) ? (
                          <div className="border-t border-rule pt-3 space-y-2">
                            {phase.resources?.length ? (
                              <div className="fade-in-up" style={{ animationDelay: "180ms" }}>
                                <div className="text-[10px] font-semibold text-indigo-500 mb-1">📚 推荐资源</div>
                                <div className="flex flex-wrap gap-1">
                                  {phase.resources.map((r, k) => (
                                    <span key={k} className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-500 border border-indigo-200/50">{r}</span>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                            {phase.projects?.length ? (
                              <div className="fade-in-up" style={{ animationDelay: "240ms" }}>
                                <div className="text-[10px] font-semibold text-teal-600 mb-1">📝 推荐项目</div>
                                <div className="flex flex-wrap gap-1">
                                  {phase.projects.map((p, k) => (
                                    <span key={k} className="text-[10px] px-1.5 py-0.5 rounded bg-teal-50 text-teal-600 border border-teal-200/50">{p}</span>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        ) : null}

                        {/* 模块八：阶段任务全部完成后，触发能力评估入口 */}
                        {phaseComplete && assessmentHistory && !isExample && phase.related_skills.length > 0 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartPhaseAssessment(phase);
                            }}
                            className="w-full mt-2 py-2 rounded-lg border border-accent/40 bg-accent/5 text-accent text-xs font-semibold hover:bg-accent/10 transition-colors flex items-center justify-center gap-1.5 fade-in-up"
                            style={{ animationDelay: "300ms" }}
                          >
                            <span>✨</span>
                            <span>评估本阶段带来的能力提升</span>
                            <span>→</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 组件五：成长曲线（能力分数变化趋势） */}
          {!isExample && assessmentHistory && (() => {
            // 至少有一个能力项有 >=2 条记录时才显示
            const hasMultiPoints = Object.values(assessmentHistory).some(
              (list) => list && list.length >= 2
            );
            if (!hasMultiPoints) return null;

            // 构造成长曲线数据
            const skillNames = result.gaps.map((g) => g.name);
            // 收集所有时间点（去重排序）
            const allTimes: string[] = [];
            for (const name of skillNames) {
              const list = assessmentHistory[name];
              if (list) {
                for (const entry of list) {
                  if (!allTimes.includes(entry.time)) allTimes.push(entry.time);
                }
              }
            }
            allTimes.sort();
            // 格式化时间标签
            const timeLabels = allTimes.map((t) => {
              const d = new Date(t);
              return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
            });

            // 为每个能力项构建数据序列
            const series = skillNames.map((name, idx) => {
              const list = assessmentHistory[name] || [];
              const data = allTimes.map((t) => {
                // 找到该时间点或之前最近的分数
                const entry = [...list].reverse().find((e) => e.time <= t);
                return entry ? entry.score : null;
              });
              // 只展示有变化的能力项（至少2个不同值）
              const uniqueVals = [...new Set(data.filter((v) => v !== null))];
              if (uniqueVals.length < 2) return null;
              const colors = ["#6366f1", "#14b8a6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];
              return {
                name,
                type: "line" as const,
                data,
                smooth: true,
                symbol: "circle",
                symbolSize: 6,
                lineStyle: { width: 2, color: colors[idx % colors.length] },
                itemStyle: { color: colors[idx % colors.length] },
              };
            }).filter(Boolean);

            if (series.length === 0) return null;

            const growthChartOption = {
              tooltip: {
                trigger: "axis" as const,
                backgroundColor: "rgba(255,255,255,0.95)",
                borderColor: "#e2e8f0",
                borderWidth: 1,
                textStyle: { fontSize: 11, color: "#0f1729" },
                padding: [6, 10],
                confine: true,
              },
              legend: {
                data: series.map((s) => s!.name),
                bottom: 0,
                textStyle: { fontSize: 10, color: "#64748b" },
                itemWidth: 12,
                itemHeight: 8,
                type: "scroll" as const,
              },
              grid: {
                left: "8%",
                right: "5%",
                top: "8%",
                bottom: "18%",
              },
              xAxis: {
                type: "category" as const,
                data: timeLabels,
                axisLine: { lineStyle: { color: "#e2e8f0" } },
                axisLabel: { fontSize: 10, color: "#64748b" },
              },
              yAxis: {
                type: "value" as const,
                min: 0,
                max: 5,
                interval: 1,
                axisLine: { lineStyle: { color: "#e2e8f0" } },
                axisLabel: { fontSize: 10, color: "#64748b" },
                splitLine: { lineStyle: { color: "#f1f5f9" } },
              },
              series,
            };

            return (
              <div className="bg-bg2 border border-rule rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "550ms" }}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-ink">成长曲线</h3>
                  <span className="text-[10px] text-muted">完成阶段任务后自动记录</span>
                </div>
                <ReactECharts
                  option={growthChartOption}
                  style={{ height: 240, width: "100%" }}
                  notMerge={true}
                />
              </div>
            );
          })()}

          {/* 操作按钮（示例模式或未保存时显示） */}
          {(isExample || !savedToMyMaps) && (
          <div className="flex gap-3 mt-4 sm:mt-6 justify-center fade-in-up" style={{ animationDelay: "600ms" }}>
            <button
              onClick={() => isExample ? setStep("mode-select") : handleReset()}
              className="px-4 sm:px-6 py-2.5 rounded-lg border border-rule text-sm font-semibold text-ink hover:bg-bg3 transition-colors"
            >
              {isExample ? "返回首页" : "重新探索"}
            </button>
            {!isExample && !savedToMyMaps && (
              <button
                onClick={handleSaveToMyMaps}
                className="px-4 sm:px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
              >
                💾 保存到我的地图
              </button>
            )}
          </div>
          )}

          {/* 隐私说明 */}
          <p className="text-[10px] text-muted/60 text-center mt-6 pb-4">
            你的数据仅保存在本地浏览器中，我们不会上传或存储任何个人信息。
          </p>
        </div>

        {/* 模块八：阶段能力评估面板（底部半屏，支持批量评分） */}
        {!isExample && updatePanelPhase && v2Result && assessmentHistory && progress && (
          <UpdateSkillPanel
            phaseName={updatePanelPhase}
            result={v2Result}
            history={assessmentHistory}
            progress={progress}
            pendingScores={pendingScores}
            onScoreChange={(skill, v) =>
              setPendingScores((prev) => ({ ...prev, [skill]: v }))
            }
            onClose={() => setUpdatePanelPhase(null)}
            onConfirm={(scores) => {
              // 1. 批量写入历史
              let nextHistory = assessmentHistory;
              for (const [skill, score] of Object.entries(scores)) {
                nextHistory = pushSkillScore(nextHistory, skill, score);
              }
              setAssessmentHistory(nextHistory);
              // 2. 批量更新 currentLevels
              const nextLevels = { ...currentLevels, ...scores };
              setCurrentLevels(nextLevels);
              // 3. 重算 gaps（驱动雷达图、缺口清单、时间线达成态刷新）
              const nextGaps = recalcGaps(v2Result.gaps, nextLevels);
              setV2Result({ ...v2Result, gaps: nextGaps });
              // 4. 关闭面板
              setUpdatePanelPhase(null);
              // 5. 同步保存到 localStorage
              try {
                const all = loadSessions();
                if (all.length > 0) {
                  all[0] = {
                    ...all[0],
                    assessmentHistory: nextHistory,
                    currentLevels: nextLevels,
                    result: { ...v2Result, gaps: nextGaps },
                    timestamp: all[0].timestamp,
                  };
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
                }
              } catch {}
            }}
          />
        )}

        {/* 模块十：能力自评复测面板 */}
        {!isExample && showReAssessment && v2Result && progress && (
          <ReAssessmentPanel
            gaps={v2Result.gaps}
            initialLevels={currentLevels}
            pendingScores={reAssessmentScores}
            onScoreChange={(skill, v) =>
              setReAssessmentScores((prev) => ({ ...prev, [skill]: v }))
            }
            onClose={() => setShowReAssessment(false)}
            onConfirm={(scores) => {
              // 1. 保存复评分数到 localStorage
              try {
                const all = loadSessions();
                if (all.length > 0) {
                  all[0] = {
                    ...all[0],
                    reAssessment: scores,
                    timestamp: all[0].timestamp,
                  };
                  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
                }
              } catch {}
              // 2. 关闭复评面板
              setShowReAssessment(false);
              // 3. 用最新进度触发挥就绪度报告
              if (progress) triggerReadinessReport(progress);
            }}
          />
        )}

        {/* 模块十：就绪度检测报告弹窗 */}
        {!isExample && showReadinessReport && readinessResult && progress && (
          <ReadinessReportModal
            result={readinessResult}
            targetRole={targetRole}
            userScores={
              loadSessions()[0]?.reAssessment ??
              loadSessions()[0]?.currentLevels ??
              loadSessions()[0]?.assessmentScores ??
              {}
            }
            requiredScores={getJobRequiredScores(targetRole) ?? {}}
            onClose={() => setShowReadinessReport(false)}
            onReAssess={() => {
              setShowReadinessReport(false);
              setShowReAssessment(true);
            }}
          />
        )}
      </div>
    );
  };

  // ============ 主渲染 ============
  return (
    <main className="flex-1">
      {step === "mode-select" && renderModeSelect()}
      {step === "path-a-form" && renderPathAForm()}
      {step === "path-b-step1" && renderPathBStep1()}
      {step === "path-b-step2" && renderPathBStep2()}
      {step === "path-b-step3" && renderPathBStep3()}
      {step === "path-b-result" && renderPathBResult()}
      {step === "assessment" && renderAssessment()}
      {step === "loading" && renderLoading()}
      {step === "result" && v2Result && renderResult(v2Result, false)}
      {step === "example" && renderResult(EXAMPLE_RESULT, true)}

      {/* 模块十一：保存成功 Toast */}
      {showSaveToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-[var(--success)] text-white px-5 py-2.5 rounded-lg shadow-lg text-sm font-medium animate-fade-in-up">
          已保存到我的地图，可随时查看和更新进度
        </div>
      )}

      {/* 每日回访：能力提升 Toast */}
      {skillUpToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium animate-fade-in-up"
          style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)", color: "white", maxWidth: "90vw" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">📈</span>
            <div>
              <div className="font-bold">能力提升！</div>
              <div className="text-xs opacity-90 mt-0.5">
                {skillUpToast.map((s) => `+1 ${s}`).join("，")}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 模块十一：移动端底部导航栏（仅非首页 mode-select 时显示） */}
      {isMobile && step !== "mode-select" && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg2)] border-t border-rule shadow-[0_-1px_4px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-around h-14">
            <Link
              href="/"
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-accent"
              onClick={() => handleReset()}
            >
              <span className="text-lg">🗺️</span>
              生成地图
            </Link>
            <Link
              href="/my-maps"
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-muted"
            >
              <span className="text-lg">📋</span>
              我的地图
            </Link>
          </div>
        </nav>
      )}
    </main>
  );
}

// ============ 模块十：能力自评复测面板 ============
function ReAssessmentPanel({
  gaps,
  initialLevels,
  pendingScores,
  onScoreChange,
  onClose,
  onConfirm,
}: {
  gaps: GapItem[];
  initialLevels: Record<string, number>;
  pendingScores: Record<string, number>;
  onScoreChange: (skill: string, v: number) => void;
  onClose: () => void;
  onConfirm: (scores: Record<string, number>) => void;
}) {
  // 提交：合并 pending 和 initial
  const handleConfirm = () => {
    const scores: Record<string, number> = {};
    for (const g of gaps) {
      scores[g.name] = pendingScores[g.name] ?? initialLevels[g.name] ?? 1;
    }
    onConfirm(scores);
  };

  // 模块十一：下滑关闭手势
  const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
  const [dragStartY, setDragStartY] = useState(0);
  const [dragDeltaY, setDragDeltaY] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartY(e.touches[0].clientY);
    setDragDeltaY(0);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    const delta = e.touches[0].clientY - dragStartY;
    if (delta > 0) setDragDeltaY(delta);
  };
  const handleTouchEnd = () => {
    if (dragDeltaY > 80) onClose();
    setDragDeltaY(0);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}>
      <div
        className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl shadow-2xl max-h-[85vh] overflow-y-auto"
        style={isMobile && dragDeltaY > 0 ? { transform: `translateY(${dragDeltaY}px)`, transition: "none" } : undefined}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={isMobile ? handleTouchStart : undefined}
        onTouchMove={isMobile ? handleTouchMove : undefined}
        onTouchEnd={isMobile ? handleTouchEnd : undefined}
      >
        {/* 模块十一：移动端拖动条 */}
        {isMobile && <div className="bottom-sheet-handle" />}
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-rule px-5 py-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-ink">能力自评复测</h3>
            <p className="text-xs text-muted mt-0.5">生成报告前，我们先更新一下你的能力分数</p>
          </div>
          <button onClick={onClose} className="hidden sm:block text-muted hover:text-ink text-xl leading-none">×</button>
        </div>

        <div className="px-5 py-4 space-y-3">
          {gaps.map((g) => {
            const v = pendingScores[g.name] ?? initialLevels[g.name] ?? 1;
            return (
              <div key={g.name} className="border border-rule rounded-lg p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-ink">{g.name}</span>
                  <span className="text-xs text-muted">目标 L{g.target} · 当前 L{v}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => onScoreChange(g.name, n)}
                      className={`flex-1 py-1.5 rounded text-xs font-semibold transition-colors ${
                        v >= n
                          ? "bg-accent text-white"
                          : "bg-bg3 text-muted hover:bg-accent/20"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-rule px-5 py-3 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-rule text-sm font-semibold text-ink hover:bg-bg3"
          >
            稍后再评
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            生成就绪度报告
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ 模块十：就绪度检测报告弹窗 ============
function ReadinessReportModal({
  result,
  targetRole,
  userScores,
  requiredScores,
  onClose,
  onReAssess,
}: {
  result: ReadinessResult;
  targetRole: string;
  userScores: Record<string, number>;
  requiredScores: Record<string, number>;
  onClose: () => void;
  onReAssess: () => void;
}) {
  const report = getReadinessReport(result.grade);
  const percentile = getPercentileRank(result.score);
  const weakDetails = getWeakDimensionDetails(
    result.weakDimensions,
    userScores,
    requiredScores
  );

  // 环形图配置（双环：能力 + 产出）
  const gaugeOption = useMemo(() => {
    const abilityPercent = Math.round(result.abilityAvg * 100);
    const completionPercent = Math.round(result.completionWeight * 100);
    return {
      series: [
        {
          name: "综合就绪度",
          type: "gauge",
          startAngle: 90,
          endAngle: -270,
          radius: "85%",
          pointer: { show: false },
          progress: {
            show: true,
            overlap: false,
            roundCap: true,
            clip: false,
          },
          axisLine: {
            lineStyle: { width: 16, color: [[1, "#e2e8f0"]] },
          },
          splitLine: { show: false },
          axisTick: { show: false },
          axisLabel: { show: false },
          data: [
            {
              value: result.score,
              name: "综合就绪度",
              title: { show: false },
              detail: {
                show: true,
                formatter: `{value}%`,
                fontSize: 28,
                fontWeight: "bold" as const,
                color: result.grade === "已就绪" ? "#22c55e" : result.grade === "接近就绪" ? "#f59e0b" : "#ef4444",
                offsetCenter: [0, "0%"],
              },
              itemStyle: {
                color: result.grade === "已就绪" ? "#22c55e" : result.grade === "接近就绪" ? "#f59e0b" : "#ef4444",
              },
            },
          ],
        },
      ],
    };
  }, [result]);

  // 档位标签样式
  const gradeStyle: Record<string, string> = {
    "已就绪": "bg-green-100 text-green-700",
    "接近就绪": "bg-amber-100 text-amber-700",
    "待积累": "bg-red-100 text-red-700",
  };

  // 模块十一：下滑关闭手势
  const sheetRef = useRef<HTMLDivElement>(null);
  const [dragStartY, setDragStartY] = useState(0);
  const [dragDeltaY, setDragDeltaY] = useState(0);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 640;

  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartY(e.touches[0].clientY);
    setDragDeltaY(0);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    const delta = e.touches[0].clientY - dragStartY;
    if (delta > 0) setDragDeltaY(delta); // 只允许向下拖
  };
  const handleTouchEnd = () => {
    if (dragDeltaY > 80) onClose(); // 下滑超过80px关闭
    setDragDeltaY(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={sheetRef}
        className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
        style={isMobile && dragDeltaY > 0 ? { transform: `translateY(${dragDeltaY}px)`, transition: "none" } : undefined}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={isMobile ? handleTouchStart : undefined}
        onTouchMove={isMobile ? handleTouchMove : undefined}
        onTouchEnd={isMobile ? handleTouchEnd : undefined}
      >
        {/* 模块十一：移动端拖动条 */}
        {isMobile && <div className="bottom-sheet-handle" />}
        {/* 顶部 */}
        <div className="px-5 pt-3 pb-3 border-b border-rule">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${gradeStyle[result.grade]}`}>
              {result.grade}
            </span>
            {/* 桌面端右上角关闭按钮 */}
            <button onClick={onClose} className="hidden sm:block text-muted hover:text-ink text-xl leading-none">×</button>
          </div>
          <h3 className="text-base font-bold text-ink">{report.title}</h3>
          <p className="text-xs text-muted mt-0.5">目标岗位：{targetRole}</p>
        </div>

        {/* 环形图 */}
        <div className="px-5 py-3 flex justify-center">
          <div style={{ width: 200, height: 200 }}>
            <ReactECharts option={gaugeOption} style={{ height: "100%", width: "100%" }} />
          </div>
        </div>

        {/* 双环数据 */}
        <div className="px-5 pb-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-bg3 p-2.5 text-center">
            <div className="text-[10px] text-muted mb-0.5">能力维度</div>
            <div className="text-sm font-bold text-accent">
              {Math.round(result.abilityAvg * 100)}%
            </div>
            <div className="text-[10px] text-muted">权重 70%</div>
          </div>
          <div className="rounded-lg bg-bg3 p-2.5 text-center">
            <div className="text-[10px] text-muted mb-0.5">产出完成</div>
            <div className="text-sm font-bold text-teal-600">
              {Math.round(result.completionWeight * 100)}%
            </div>
            <div className="text-[10px] text-muted">权重 30%</div>
          </div>
        </div>

        {/* 百分位排名 */}
        <div className="px-5 pb-3">
          <div className="text-xs text-muted text-center bg-bg3/60 rounded-md py-1.5">
            你已超过 <strong className="text-accent">{percentile}%</strong> 的同方向学习者
          </div>
        </div>

        {/* 薄弱维度列表 */}
        {weakDetails.length > 0 && (
          <div className="px-5 pb-3">
            <div className="text-xs font-semibold text-ink mb-2">── 薄弱维度 ──</div>
            <div className="space-y-1.5">
              {weakDetails.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs px-2 py-1.5 rounded bg-bg3/40">
                  <span className="text-ink font-medium">{d.name}</span>
                  <span className="text-muted">
                    <span className="text-red-500 font-bold">L{d.current}</span>
                    <span className="mx-1">→</span>
                    <span className="text-green-600 font-bold">L{d.required}</span>
                    <span className="ml-2 text-[10px] text-muted">差{d.gap}级</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 三段对比柱状图（初始 → 复评 → 要求） */}
        {result.dimensionCompare && result.dimensionCompare.length > 0 && (
          <div className="px-5 pb-3">
            <div className="text-xs font-semibold text-ink mb-2">── 能力对比 ──</div>
            <div className="space-y-2">
              {result.dimensionCompare.slice(0, 6).map((d) => {
                const maxVal = Math.max(d.initial, d.reAssessment, d.required, 5);
                return (
                  <div key={d.name} className="text-xs">
                    <div className="text-muted mb-0.5 truncate" style={{ maxWidth: 200 }}>{d.name}</div>
                    <div className="flex items-center gap-1 h-2">
                      <div className="flex-1 bg-gray-200 rounded-full overflow-hidden h-2">
                        <div className="h-full bg-gray-400" style={{ width: `${(d.initial / maxVal) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-muted w-6">L{d.initial}</span>
                    </div>
                    <div className="flex items-center gap-1 h-2 mt-0.5">
                      <div className="flex-1 bg-gray-200 rounded-full overflow-hidden h-2">
                        <div className="h-full bg-accent" style={{ width: `${(d.reAssessment / maxVal) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-accent font-semibold w-6">L{d.reAssessment}</span>
                    </div>
                    <div className="flex items-center gap-1 h-2 mt-0.5">
                      <div className="flex-1 bg-gray-200 rounded-full overflow-hidden h-2">
                        <div className="h-full bg-teal-500" style={{ width: `${(d.required / maxVal) * 100}%` }} />
                      </div>
                      <span className="text-[10px] text-teal-600 w-6">L{d.required}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] text-muted mt-1.5">
              <span><span className="inline-block w-2 h-2 bg-gray-400 rounded-sm mr-1" />初始自评</span>
              <span><span className="inline-block w-2 h-2 bg-accent rounded-sm mr-1" />复评</span>
              <span><span className="inline-block w-2 h-2 bg-teal-500 rounded-sm mr-1" />岗位要求</span>
            </div>
          </div>
        )}

        {/* ===== LLM 深度评估内容（阶段三 AI 输出）===== */}
        {result.llmSource === "llm" && (
          <>
            {/* LLM 逐维度评分 */}
            {result.llmDimensionScores && result.llmDimensionScores.length > 0 && (
              <div className="px-5 pb-3">
                <div className="text-xs font-semibold text-ink mb-2">── AI 逐维度评估 ──</div>
                <div className="space-y-2">
                  {result.llmDimensionScores.map((dim, i) => (
                    <div key={i} className="text-xs bg-bg3/40 rounded-md p-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-ink">{dim.name}</span>
                        <span className="font-bold" style={{ color: dim.score >= 4 ? "#22c55e" : dim.score >= 3 ? "#f59e0b" : "#ef4444" }}>
                          {dim.score}/{dim.maxScore}
                        </span>
                      </div>
                      <p className="text-muted leading-relaxed">{dim.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 优势 */}
            {result.llmStrengths && result.llmStrengths.length > 0 && (
              <div className="px-5 pb-3">
                <div className="text-xs font-semibold text-ink mb-2">── 优势 ──</div>
                <div className="space-y-1">
                  {result.llmStrengths.map((s, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs">
                      <span className="text-green-500 mt-0.5 shrink-0">+</span>
                      <span className="text-ink leading-relaxed">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 不足 */}
            {result.llmWeaknesses && result.llmWeaknesses.length > 0 && (
              <div className="px-5 pb-3">
                <div className="text-xs font-semibold text-ink mb-2">── 待提升 ──</div>
                <div className="space-y-1">
                  {result.llmWeaknesses.map((w, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs">
                      <span className="text-red-500 mt-0.5 shrink-0">-</span>
                      <span className="text-ink leading-relaxed">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 改进建议 */}
            {result.llmSuggestions && result.llmSuggestions.length > 0 && (
              <div className="px-5 pb-3">
                <div className="text-xs font-semibold text-ink mb-2">── 改进建议 ──</div>
                <div className="space-y-1.5">
                  {result.llmSuggestions.map((sug, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs bg-blue-50/50 rounded-md p-2">
                      <span className="text-blue-500 font-bold mt-0.5 shrink-0">{i + 1}.</span>
                      <span className="text-ink leading-relaxed">{sug}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI 评语 */}
            {result.llmVerdict && (
              <div className="px-5 pb-3">
                <div className="text-xs font-semibold text-ink mb-2">── AI 总结 ──</div>
                <div className="text-xs text-ink leading-relaxed bg-accent/5 rounded-md p-2.5 border border-accent/20">
                  {result.llmVerdict}
                </div>
                {result.llmNextAction && (
                  <div className="text-xs text-accent font-medium mt-1.5 px-1">
                    下一步：{result.llmNextAction}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* LLM 评估加载中提示 */}
        {result.llmSource === "rule" && (
          <div className="px-5 pb-3">
            <div className="text-xs text-muted text-center bg-bg3/60 rounded-md py-1.5 animate-pulse">
              AI 正在做深度评估...
            </div>
          </div>
        )}

        {/* 建议 */}
        <div className="px-5 pb-3">
          <div className="text-xs text-muted bg-amber-50/50 rounded-md p-2.5 border border-amber-200/50">
            <span className="font-semibold text-amber-700">💡 建议：</span>
            <span className="text-ink">{result.llmVerdict || report.advice}</span>
          </div>
        </div>

        {/* CTA 按钮 */}
        <div className="px-5 pb-3 flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-rule text-sm font-semibold text-ink hover:bg-bg3"
          >
            关闭
          </button>
          {result.grade === "接近就绪" && (
            <button
              onClick={onReAssess}
              className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold"
              style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
            >
              {report.cta}
            </button>
          )}
        </div>

        {/* 底部说明 */}
        <div className="px-5 pb-4">
          <p className="text-[10px] text-muted/60 text-center">
            你可以随时点击进度条旁的"就绪度"按钮重新评估
          </p>
        </div>
      </div>
    </div>
  );
}

// ============ 模块八：阶段能力评估面板（底部半屏，批量评分） ============
function UpdateSkillPanel({
  phaseName,
  result,
  history,
  progress,
  pendingScores,
  onScoreChange,
  onClose,
  onConfirm,
}: {
  phaseName: string;
  result: V2Result;
  history: AssessmentHistory;
  progress: ProgressData;
  pendingScores: Record<string, number>;
  onScoreChange: (skill: string, v: number) => void;
  onClose: () => void;
  onConfirm: (scores: Record<string, number>) => void;
}) {
  // 找到当前阶段对象，获取关联能力
  const phaseObj = result.roadmap.phases.find((p) => p.phase === phaseName);
  const skillNames = phaseObj?.related_skills ?? [];

  // 该阶段所有关联任务（汇总）
  const relatedTasks = phaseObj
    ? phaseObj.tasks.map((task) => {
        const taskName = getTaskName(task);
        return {
          phase: phaseName,
          taskName,
          isDone: progress.phases[phaseName]?.[taskName] === true,
        };
      })
    : [];

  // 模块十一：下滑关闭手势
  const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
  const [dragStartY, setDragStartY] = useState(0);
  const [dragDeltaY, setDragDeltaY] = useState(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartY(e.touches[0].clientY);
    setDragDeltaY(0);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    const delta = e.touches[0].clientY - dragStartY;
    if (delta > 0) setDragDeltaY(delta);
  };
  const handleTouchEnd = () => {
    if (dragDeltaY > 80) onClose();
    setDragDeltaY(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      onClick={onClose}
    >
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />

      {/* 面板 */}
      <div
        className="relative bg-bg2 w-full max-w-[640px] rounded-t-2xl border border-rule shadow-2xl p-4 sm:p-6 max-h-[85vh] overflow-y-auto slide-up-panel"
        style={isMobile && dragDeltaY > 0 ? { transform: `translateY(${dragDeltaY}px)`, transition: "none" } : undefined}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={isMobile ? handleTouchStart : undefined}
        onTouchMove={isMobile ? handleTouchMove : undefined}
        onTouchEnd={isMobile ? handleTouchEnd : undefined}
      >
        {/* 拖拽条 */}
        <div className="mx-auto mb-3 w-10 h-1 bg-bg3 rounded-full" />

        {/* 标题 */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-base font-bold text-ink">阶段完成 · 能力复盘</div>
            <div className="text-xs text-muted mt-0.5">
              {phaseName} · 已完成 {relatedTasks.length} 个任务，看看你的能力提升？
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-muted hover:text-ink text-xl leading-none w-7 h-7 flex items-center justify-center rounded hover:bg-bg3"
          >
            ×
          </button>
        </div>

        {/* 阶段任务完成情况 */}
        {relatedTasks.length > 0 && (
          <div className="mb-4 bg-green-50/50 border border-green-200/50 rounded-lg p-3">
            <div className="text-xs font-semibold text-green-700 mb-2">
              ✅ 你已完成的本阶段任务：
            </div>
            <div className="space-y-1.5 max-h-32 overflow-y-auto">
              {relatedTasks.map((t, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-4 h-4 rounded bg-green-500 border border-green-500 text-white flex items-center justify-center text-[10px] shrink-0">
                    ✓
                  </span>
                  <span className="text-green-700 line-through">{t.taskName}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 多能力批量评分 */}
        <div className="mb-3">
          <div className="text-xs font-semibold text-ink mb-3">
            为每项关联能力重新打分：
          </div>
          <div className="space-y-4">
            {skillNames.map((skill) => {
              const gap = result.gaps.find((g) => g.name === skill);
              const histList = history[skill] || [];
              const initialScore = histList.length > 0 ? histList[0].score : gap?.current ?? 1;
              const currentScore =
                histList.length > 0 ? histList[histList.length - 1].score : gap?.current ?? 1;
              const target = gap?.target ?? 5;
              const pending = pendingScores[skill] ?? currentScore;
              const improved = pending > currentScore;

              return (
                <div key={skill} className="border border-rule rounded-lg p-3 bg-bg3/30">
                  {/* 能力信息 */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-ink">{skill}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-bg3 text-muted">
                      目标 L{target}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted mb-2">
                    初始 {initialScore} 分 → 当前 {currentScore} 分
                  </div>

                  {/* 1-5 评分按钮 */}
                  <div className="flex items-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        onClick={() => onScoreChange(skill, v)}
                        className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-all ${
                          pending === v
                            ? "bg-accent text-white shadow"
                            : "bg-bg2 text-ink hover:bg-accent/10"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={pending}
                    onChange={(e) => onScoreChange(skill, parseInt(e.target.value))}
                    className="w-full accent-accent"
                  />
                  {improved && (
                    <div className="text-[10px] text-green-600 mt-1 font-semibold">
                      ↑ 较之前提升 {pending - currentScore} 级
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 mt-4 sticky bottom-0 bg-bg2 pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-rule text-sm font-semibold text-ink hover:bg-bg3 transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => onConfirm(pendingScores)}
            className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            确认更新 ({skillNames.length} 项)
          </button>
        </div>

        <style jsx>{`
          .slide-up-panel {
            animation: slideUp 0.25s ease-out;
          }
          @keyframes slideUp {
            from {
              transform: translateY(100%);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
