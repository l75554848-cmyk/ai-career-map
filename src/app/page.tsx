"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { UserInput, GenerateResult, Skill, STAGE_LABELS, HOURS_LABELS } from "./types";

// 动态导入 ECharts 避免 SSR 问题
const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

// 加载步骤文案
const LOADING_STEPS = [
  "正在分析你的背景...",
  "正在匹配目标岗位要求...",
  "正在生成学习路线...",
];

const LOADING_RECOMMEND_STEPS = [
  "正在分析你的技能与兴趣...",
  "正在匹配适配岗位...",
  "正在生成能力地图...",
];

const CATEGORY_LABELS: Record<string, string> = {
  core: "核心能力",
  auxiliary: "辅助能力",
  bonus: "加分项",
};

const CATEGORY_COLORS: Record<string, string> = {
  core: "#6366f1",
  auxiliary: "#14b8a6",
  bonus: "#f59e0b",
};

const TIME_TO_JOB_LABELS: Record<string, string> = {
  "exploring": "仅探索方向（暂未确定求职时间）",
  "urgent": "1-3 个月内（紧急求职）",
  "soon": "3-6 个月（近期准备）",
  "medium": "6-12 个月（中期规划）",
  "long": "1-2 年（长期学习）",
  "deep": "2 年以上（深耕积累）",
};

// 探索模式兴趣标签选项
const INTEREST_OPTIONS = [
  { key: "tech", label: "技术" },
  { key: "product", label: "产品" },
  { key: "design", label: "设计" },
  { key: "data", label: "数据" },
  { key: "business", label: "商业" },
  { key: "content", label: "内容" },
  { key: "communication", label: "沟通" },
  { key: "research", label: "研究" },
  { key: "creative", label: "创意" },
  { key: "analysis", label: "分析" },
  { key: "people", label: "人事" },
  { key: "education", label: "教育" },
];

// 探索模式表单输入
type ExploreInput = {
  major: string;
  stage: string;
  weeklyHours: string;
  timeToJob: string;
  existingSkills: string;
  interests: string[];
  // 补充信息
  goal: string;
  preferredCity: string;
  preferredIndustry: string;
  salaryExpectation: string;
  personalInfo: string;
  capabilityExpectation: string;
};

// 推荐岗位
type RecommendRole = {
  id: string;
  title: string;
  brief: string;
  pitch: string;
  matchScore: number;
  matchReasons: string[];
  matchedSkills: string[];
  matchedInterests: string[];
  result: GenerateResult;
};

type RecommendResponse = {
  summary: string;
  roles: RecommendRole[];
};

type Mode = "direct" | "explore";
type View = "form" | "loading" | "result" | "recommend-form" | "recommend-loading" | "recommend-result";
type ResultKind = "direct" | "recommend";

export default function Home() {
  const [mode, setMode] = useState<Mode>("direct");
  const [view, setView] = useState<View>("form");
  const [resultKind, setResultKind] = useState<ResultKind>("direct");
  const [loadingStep, setLoadingStep] = useState(0);

  // 直接生成模式
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [userInput, setUserInput] = useState<UserInput>({
    major: "",
    stage: "sophomore",
    weeklyHours: "10",
    targetRole: "",
    existingSkills: "",
    extraNote: "",
    goal: "",
    preferredCity: "",
    preferredIndustry: "",
    salaryExpectation: "",
    personalInfo: "",
    capabilityExpectation: "",
  });

  // 探索模式
  const [exploreInput, setExploreInput] = useState<ExploreInput>({
    major: "",
    stage: "sophomore",
    weeklyHours: "10",
    timeToJob: "medium",
    existingSkills: "",
    interests: [],
    goal: "",
    preferredCity: "",
    preferredIndustry: "",
    salaryExpectation: "",
    personalInfo: "",
    capabilityExpectation: "",
  });
  const [recommendData, setRecommendData] = useState<RecommendResponse | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [expandedPhase, setExpandedPhase] = useState<number | null>(0);
  const [highlightSkill, setHighlightSkill] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const skillCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // 表单校验（直接模式）
  const validateDirect = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!userInput.major.trim()) newErrors.major = "请填写专业背景";
    if (!userInput.targetRole.trim()) newErrors.targetRole = "请填写目标岗位";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [userInput]);

  // 表单校验（探索模式）
  const validateExplore = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};
    if (!exploreInput.major.trim() && !exploreInput.existingSkills.trim() && exploreInput.interests.length === 0) {
      newErrors.explore = "请至少填写专业、已有技能或选择一项兴趣";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [exploreInput]);

  // 直接模式：生成能力地图
  const handleGenerateDirect = useCallback(async () => {
    if (!validateDirect()) return;
    setResultKind("direct");
    setView("loading");
    setLoadingStep(0);

    const stepTimer = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1000);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userInput),
      });

      clearInterval(stepTimer);

      if (!res.ok) throw new Error("请求失败");

      const data: GenerateResult = await res.json();
      setResult(data);
      setView("result");
    } catch {
      clearInterval(stepTimer);
      alert("生成失败，请检查网络后重试");
      setView("form");
    }
  }, [userInput, validateDirect]);

  // 探索模式：匹配推荐岗位
  const handleRecommend = useCallback(async () => {
    if (!validateExplore()) return;
    setResultKind("recommend");
    setView("recommend-loading");
    setLoadingStep(0);

    const stepTimer = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < LOADING_RECOMMEND_STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1000);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          major: exploreInput.major,
          stage: exploreInput.stage,
          weeklyHours: exploreInput.weeklyHours,
          timeToJob: exploreInput.timeToJob,
          existingSkills: exploreInput.existingSkills,
          interests: exploreInput.interests.join("。"),
          extraInfo: [
            exploreInput.goal,
            exploreInput.preferredCity,
            exploreInput.preferredIndustry,
            exploreInput.salaryExpectation,
            exploreInput.personalInfo,
            exploreInput.capabilityExpectation,
          ].filter(Boolean).join("，"),
        }),
      });

      clearInterval(stepTimer);

      if (!res.ok) throw new Error("推荐失败");

      const data: RecommendResponse = await res.json();
      setRecommendData(data);
      setSelectedRoleId(data.roles[0]?.id || null);
      setView("recommend-result");
    } catch {
      clearInterval(stepTimer);
      alert("推荐失败，请检查网络后重试");
      setView("recommend-form");
    }
  }, [exploreInput, validateExplore]);

  // 重置回表单
  const handleReset = useCallback(() => {
    setResult(null);
    setRecommendData(null);
    setSelectedRoleId(null);
    setExpandedPhase(0);
    setHighlightSkill(null);
    setActiveCategory("all");
    if (mode === "direct") {
      setView("form");
    } else {
      setView("recommend-form");
    }
  }, [mode]);

  // 切换模式
  const handleModeSwitch = useCallback((m: Mode) => {
    setMode(m);
    if (m === "direct") {
      setView("form");
    } else {
      setView("recommend-form");
    }
    setErrors({});
  }, []);

  // 兴趣标签多选切换
  const toggleInterest = useCallback((key: string) => {
    setExploreInput((prev) => {
      const has = prev.interests.includes(key);
      return {
        ...prev,
        interests: has
          ? prev.interests.filter((k) => k !== key)
          : [...prev.interests, key],
      };
    });
  }, []);

  // 点击雷达图能力点 → 高亮卡片
  const handleRadarClick = useCallback((skillName: string) => {
    setHighlightSkill(skillName);
    const el = skillCardRefs.current[skillName];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => setHighlightSkill(null), 2000);
  }, []);

  // 点击能力卡片 → 高亮雷达图
  const handleCardClick = useCallback((skillName: string) => {
    setHighlightSkill(skillName);
    setTimeout(() => setHighlightSkill(null), 2000);
  }, []);

  // 当前展示的推荐岗位
  const currentRole: RecommendRole | null =
    resultKind === "recommend" && recommendData && selectedRoleId
      ? recommendData.roles.find((r) => r.id === selectedRoleId) || null
      : null;

  // 当前用于渲染的 GenerateResult（直接模式 / 探索模式切换岗位）
  const activeResult: GenerateResult | null =
    resultKind === "direct" ? result : currentRole?.result || null;

  // 过滤后的技能
  const filteredSkills = activeResult?.skills.filter(
    (s) => activeCategory === "all" || s.category === activeCategory
  ) || [];

  // 雷达图配置
  const radarOption = activeResult ? {
    tooltip: { trigger: "item" },
    legend: {
      data: ["当前水平", "目标水平"],
      bottom: 0,
      textStyle: { fontSize: 11, color: "#64748b" },
      itemWidth: 12,
      itemHeight: 8,
    },
    radar: {
      indicator: activeResult.skills.map((s) => ({ name: s.name, max: 5 })),
      shape: "polygon",
      splitNumber: 5,
      radius: "65%",
      axisName: { color: "#0f1729", fontSize: 10 },
      splitArea: {
        areaStyle: {
          color: ["rgba(99,102,241,0.02)", "rgba(99,102,241,0.04)"],
        },
      },
      splitLine: { lineStyle: { color: "#e2e8f0" } },
      axisLine: { lineStyle: { color: "#e2e8f0" } },
    },
    series: [
      {
        type: "radar",
        data: [
          {
            value: activeResult.skills.map((s) => s.currentLevel),
            name: "当前水平",
            areaStyle: { color: "rgba(99,102,241,0.2)" },
            lineStyle: { color: "#6366f1", width: 2 },
            itemStyle: { color: "#6366f1" },
          },
          {
            value: activeResult.skills.map((s) => s.targetLevel),
            name: "目标水平",
            areaStyle: { color: "rgba(20,184,166,0.1)" },
            lineStyle: { color: "#14b8a6", width: 2, type: "dashed" as const },
            itemStyle: { color: "#14b8a6" },
          },
        ],
      },
    ],
  } : null;

  // 切换岗位时重置内部 UI 状态
  useEffect(() => {
    setActiveCategory("all");
    setExpandedPhase(0);
    setHighlightSkill(null);
    skillCardRefs.current = {};
  }, [selectedRoleId]);

  // 结果页渲染后滚动到顶部
  useEffect(() => {
    if ((view === "result" || view === "recommend-result") && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [view]);

  // ============ 渲染模式切换 Tab ============
  const renderModeSwitch = () => (
    <div className="flex justify-center mb-4 sm:mb-6 px-2">
      <div className="inline-flex bg-bg2 border border-rule rounded-full p-1 shadow-sm w-full max-w-[320px]">
        <button
          onClick={() => handleModeSwitch("direct")}
          className={`flex-1 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
            mode === "direct"
              ? "text-white shadow-sm"
              : "text-muted hover:text-ink"
          }`}
          style={mode === "direct" ? { background: "linear-gradient(135deg, #6366f1, #14b8a6)" } : {}}
        >
          🎯 已有目标
        </button>
        <button
          onClick={() => handleModeSwitch("explore")}
          className={`flex-1 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
            mode === "explore"
              ? "text-white shadow-sm"
              : "text-muted hover:text-ink"
          }`}
          style={mode === "explore" ? { background: "linear-gradient(135deg, #6366f1, #14b8a6)" } : {}}
        >
          🧭 不知道做什么
        </button>
      </div>
    </div>
  );

  // ============ 渲染：直接模式表单 ============
  const renderDirectForm = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[480px]">
        {renderModeSwitch()}

        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{
            background: "linear-gradient(135deg, #6366f1, #14b8a6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            AI Career Map
          </h1>
          <p className="text-muted text-xs sm:text-sm">输入你的背景，AI 帮你画出能力提升地图</p>
        </div>

        <div className="bg-bg2 rounded-xl border border-rule p-4 sm:p-6 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              你的专业背景 <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={userInput.major}
              onChange={(e) => setUserInput({ ...userInput, major: e.target.value })}
              placeholder="如：英语专业 / 计算机 / 市场营销"
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            {errors.major && <p className="text-danger text-xs mt-1">{errors.major}</p>}
            <p className="text-muted text-xs mt-1">填写你的大学专业或当前工作领域</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                当前阶段 <span className="text-danger">*</span>
              </label>
              <select
                value={userInput.stage}
                onChange={(e) => setUserInput({ ...userInput, stage: e.target.value })}
                className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
              >
                {Object.entries(STAGE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                每周可投入学习时间
              </label>
              <select
                value={userInput.weeklyHours}
                onChange={(e) => setUserInput({ ...userInput, weeklyHours: e.target.value })}
                className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
              >
                {Object.entries(HOURS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              目标岗位 <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={userInput.targetRole}
              onChange={(e) => setUserInput({ ...userInput, targetRole: e.target.value })}
              placeholder="如：AI 产品经理 / 数据分析师 / 全栈开发"
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
            {errors.targetRole && <p className="text-danger text-xs mt-1">{errors.targetRole}</p>}
            <p className="text-muted text-xs mt-1">你想转型或求职的方向</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              已有技能（选填）
            </label>
            <textarea
              value={userInput.existingSkills}
              onChange={(e) => setUserInput({ ...userInput, existingSkills: e.target.value })}
              placeholder="列出你已经掌握或学过的技能，如：基础 Python、Excel 数据透视、英语专八"
              rows={2}
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[60px]"
            />
            <p className="text-muted text-xs mt-1">帮助 AI 更精准地分析你的能力差距</p>
          </div>

          {/* 补充信息 */}
          <details className="mb-6 border border-rule rounded-lg overflow-hidden">
            <summary className="px-4 py-2.5 text-sm font-semibold text-ink cursor-pointer bg-bg2 hover:bg-bg3 transition-colors select-none">
              补充信息（选填，帮助 AI 更精准分析）
            </summary>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">职业目标 / 方向</label>
                <input
                  type="text"
                  value={userInput.goal}
                  onChange={(e) => setUserInput({ ...userInput, goal: e.target.value })}
                  placeholder="如：想进大厂做技术，或者想创业"
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">期望城市</label>
                  <input
                    type="text"
                    value={userInput.preferredCity}
                    onChange={(e) => setUserInput({ ...userInput, preferredCity: e.target.value })}
                    placeholder="如：北京 / 上海 / 成都"
                    className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">期望行业</label>
                  <input
                    type="text"
                    value={userInput.preferredIndustry}
                    onChange={(e) => setUserInput({ ...userInput, preferredIndustry: e.target.value })}
                    placeholder="如：互联网 / 金融 / 教育"
                    className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">薪资期望</label>
                <input
                  type="text"
                  value={userInput.salaryExpectation}
                  onChange={(e) => setUserInput({ ...userInput, salaryExpectation: e.target.value })}
                  placeholder="如：8-12k / 不限 / 看成长空间"
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">个人情况</label>
                <textarea
                  value={userInput.personalInfo}
                  onChange={(e) => setUserInput({ ...userInput, personalInfo: e.target.value })}
                  placeholder="如：985本科在读，有实习经历，性格外向"
                  rows={2}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">能力期望</label>
                <textarea
                  value={userInput.capabilityExpectation}
                  onChange={(e) => setUserInput({ ...userInput, capabilityExpectation: e.target.value })}
                  placeholder="如：想提升数据分析能力 / 希望能独立做项目"
                  rows={2}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[44px]"
                />
              </div>
            </div>
          </details>

          <button
            onClick={handleGenerateDirect}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            生成我的能力地图 →
          </button>
        </div>
      </div>
    </div>
  );

  // ============ 渲染：探索模式表单 ============
  const renderExploreForm = () => (
    <div className="min-h-screen flex items-start justify-center pt-4 pb-16 px-3 sm:pt-8 sm:pb-20 sm:px-4">
      <div className="w-full max-w-[480px]">
        {renderModeSwitch()}

        <div className="text-center mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2" style={{
            background: "linear-gradient(135deg, #6366f1, #14b8a6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            探索你的职业方向
          </h1>
          <p className="text-muted text-xs sm:text-sm">告诉我们你会的和你感兴趣的，AI 为你匹配 3 个适配岗位</p>
        </div>

        <div className="bg-bg2 rounded-xl border border-rule p-4 sm:p-6 shadow-sm">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              你的专业背景
            </label>
            <input
              type="text"
              value={exploreInput.major}
              onChange={(e) => setExploreInput({ ...exploreInput, major: e.target.value })}
              placeholder="如：英语专业 / 计算机 / 市场营销"
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                当前阶段
              </label>
              <select
                value={exploreInput.stage}
                onChange={(e) => setExploreInput({ ...exploreInput, stage: e.target.value })}
                className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
              >
                {Object.entries(STAGE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                计划求职时间
              </label>
              <select
                value={exploreInput.timeToJob}
                onChange={(e) => setExploreInput({ ...exploreInput, timeToJob: e.target.value })}
                className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
              >
                {Object.entries(TIME_TO_JOB_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-1">
                每周可投入学习时间
              </label>
              <select
                value={exploreInput.weeklyHours}
                onChange={(e) => setExploreInput({ ...exploreInput, weeklyHours: e.target.value })}
                className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors bg-white"
              >
                {Object.entries(HOURS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-ink mb-1">
              已有技能
            </label>
            <textarea
              value={exploreInput.existingSkills}
              onChange={(e) => setExploreInput({ ...exploreInput, existingSkills: e.target.value })}
              placeholder="用逗号或空格分隔，如：Python, SQL, Excel, Figma, 写作, 演讲"
              rows={2}
              className="w-full px-3 py-2 border border-rule rounded-lg text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[60px]"
            />
            <p className="text-muted text-xs mt-1">把你已经会的都列出来，越多越准</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-ink mb-2">
              你感兴趣的方向（可多选）
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const active = exploreInput.interests.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => toggleInterest(opt.key)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                      active
                        ? "text-white border-transparent"
                        : "bg-white text-ink border-rule hover:border-accent"
                    }`}
                    style={active ? { background: "linear-gradient(135deg, #6366f1, #14b8a6)" } : {}}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-muted text-xs mt-2">至少选 1 个，可多选</p>
          </div>

          {/* 补充信息 */}
          <details className="mb-4 border border-rule rounded-lg overflow-hidden">
            <summary className="px-4 py-2.5 text-sm font-semibold text-ink cursor-pointer bg-bg2 hover:bg-bg3 transition-colors select-none">
              补充信息（选填，帮助 AI 更精准推荐）
            </summary>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">职业目标 / 方向</label>
                <input
                  type="text"
                  value={exploreInput.goal}
                  onChange={(e) => setExploreInput({ ...exploreInput, goal: e.target.value })}
                  placeholder="如：想进大厂做技术，或者想创业"
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">期望城市</label>
                  <input
                    type="text"
                    value={exploreInput.preferredCity}
                    onChange={(e) => setExploreInput({ ...exploreInput, preferredCity: e.target.value })}
                    placeholder="如：北京 / 上海 / 成都"
                    className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">期望行业</label>
                  <input
                    type="text"
                    value={exploreInput.preferredIndustry}
                    onChange={(e) => setExploreInput({ ...exploreInput, preferredIndustry: e.target.value })}
                    placeholder="如：互联网 / 金融 / 教育"
                    className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">薪资期望</label>
                <input
                  type="text"
                  value={exploreInput.salaryExpectation}
                  onChange={(e) => setExploreInput({ ...exploreInput, salaryExpectation: e.target.value })}
                  placeholder="如：8-12k / 不限 / 看成长空间"
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">个人情况</label>
                <textarea
                  value={exploreInput.personalInfo}
                  onChange={(e) => setExploreInput({ ...exploreInput, personalInfo: e.target.value })}
                  placeholder="如：985本科在读，有实习经历，性格外向"
                  rows={2}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">能力期望</label>
                <textarea
                  value={exploreInput.capabilityExpectation}
                  onChange={(e) => setExploreInput({ ...exploreInput, capabilityExpectation: e.target.value })}
                  placeholder="如：想提升数据分析能力 / 希望能独立做项目"
                  rows={2}
                  className="w-full px-3 py-1.5 border border-rule rounded-lg text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-colors resize-y min-h-[44px]"
                />
              </div>
            </div>
          </details>

          {errors.explore && (
            <p className="text-danger text-xs mb-3">{errors.explore}</p>
          )}

          <button
            onClick={handleRecommend}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90 active:scale-[0.98]"
            style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
          >
            为我匹配适配岗位 →
          </button>
        </div>
      </div>
    </div>
  );

  // ============ 渲染加载状态 ============
  const renderLoading = (steps: string[]) => (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-bg3 border-t-accent rounded-full mx-auto mb-4 spinner" />
        <p className="text-muted text-sm mb-2">AI 正在为你工作...</p>
        <p className="text-accent text-xs">{steps[loadingStep]}</p>
      </div>
    </div>
  );

  // ============ 渲染能力卡片 ============
  const renderSkillCard = (skill: Skill, index: number) => {
    const gapValue = skill.targetLevel - skill.currentLevel;
    const isHighlighted = highlightSkill === skill.name;

    return (
      <div
        key={skill.name}
        ref={(el) => { skillCardRefs.current[skill.name] = el; }}
        onClick={() => handleCardClick(skill.name)}
        className={`bg-white border border-rule rounded-lg p-2.5 sm:p-3 cursor-pointer transition-shadow hover:shadow-md ${
          isHighlighted ? "highlight-pulse ring-2 ring-accent/30" : ""
        } fade-in-up`}
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-ink">{skill.name}</span>
          <span
            className="text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: `${CATEGORY_COLORS[skill.category]}18`,
              color: CATEGORY_COLORS[skill.category],
            }}
          >
            {CATEGORY_LABELS[skill.category]}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs text-muted w-14 shrink-0">当前 L{skill.currentLevel}</span>
          <div className="flex-1 h-1.5 bg-bg3 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full skill-bar-fill"
              style={{ width: `${(skill.currentLevel / 5) * 100}%`, background: "#6366f1" }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-muted w-14 shrink-0">目标 L{skill.targetLevel}</span>
          <div className="flex-1 h-1.5 bg-bg3 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full skill-bar-fill"
              style={{ width: `${(skill.targetLevel / 5) * 100}%`, background: "#14b8a6" }}
            />
          </div>
        </div>

        {gapValue > 0 && (
          <p className="text-xs text-muted leading-relaxed mb-2">
            <span className="font-semibold text-accent3">差距 +{gapValue}</span>：{skill.suggestion}
          </p>
        )}

        {/* 毕业标准、推荐项目、推荐资源 */}
        {(skill.standard || skill.projects?.length > 0 || skill.resources?.length > 0) && (
          <div className="border-t border-rule pt-2 mt-2 space-y-2">
            {skill.standard && (
              <div>
                <p className="text-xs font-semibold text-ink mb-1">毕业标准</p>
                <p className="text-xs text-muted leading-relaxed">{skill.standard}</p>
              </div>
            )}
            {skill.projects && skill.projects.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-ink mb-1">推荐项目</p>
                <ul className="text-xs text-muted space-y-0.5">
                  {skill.projects.map((p, i) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-accent">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {skill.resources && skill.resources.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-ink mb-1">推荐资源</p>
                <div className="flex flex-wrap gap-1">
                  {skill.resources.map((r, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-0.5 rounded bg-bg2 text-muted border border-rule"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ============ 渲染时间线 ============
  const renderRoadmap = () => {
    if (!activeResult) return null;

    return (
      <div className="relative pl-8 mt-6">
        <div
          className="absolute left-[7px] top-2 bottom-2 w-0.5"
          style={{ background: "linear-gradient(to bottom, #6366f1, #14b8a6)" }}
        />

        {activeResult.roadmap.map((phase, i) => {
          const isExpanded = expandedPhase === i;
          return (
            <div
              key={i}
              className="relative mb-6 last:mb-0 fade-in-up"
              style={{ animationDelay: `${(activeResult.skills.length + i) * 80}ms` }}
            >
              <div
                className={`absolute -left-8 top-1 w-[18px] h-[18px] rounded-full border-[3px] border-accent bg-white z-10 ${
                  i === 0 ? "!bg-accent" : ""
                }`}
              />

              <div
                className="cursor-pointer"
                onClick={() => setExpandedPhase(isExpanded ? null : i)}
              >
                <div className="text-xs font-bold text-accent uppercase tracking-wider">
                  {phase.duration}
                </div>
                <div className="text-sm font-semibold text-ink mt-0.5">{phase.phase}</div>
                <div className="text-xs text-muted mt-0.5">{phase.goal}</div>

                <span className="text-xs text-accent mt-1 inline-block">
                  {isExpanded ? "收起 ▲" : "展开 ▼"}
                </span>
              </div>

              {isExpanded && (
                <div className="mt-2 ml-0 space-y-1.5">
                  {phase.tasks.map((task, j) => (
                    <div
                      key={j}
                      className="flex items-start gap-2 text-sm text-ink fade-in-up"
                      style={{ animationDelay: `${j * 60}ms` }}
                    >
                      <span className="w-5 h-5 rounded-md bg-bg3 flex items-center justify-center text-xs text-muted shrink-0 mt-0.5">
                        {j + 1}
                      </span>
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // ============ 渲染：直接模式结果页 ============
  const renderDirectResult = () => {
    if (!result) return null;

    const totalSkills = result.skills.length;
    const coreCount = result.skills.filter((s) => s.category === "core").length;
    const avgGap = (
      result.skills.reduce((sum, s) => sum + (s.targetLevel - s.currentLevel), 0) / totalSkills
    ).toFixed(1);
    const totalWeeks = result.roadmap.reduce((sum, r) => {
      const match = r.duration.match(/(\d+)/);
      return sum + (match ? parseInt(match[1]) : 0);
    }, 0);

    return (
      <div ref={resultRef} className="min-h-screen pb-16 px-3 sm:pb-20 sm:px-4 pt-4 sm:pt-8">
        <div className="max-w-[900px] mx-auto">
          <div className="text-center mb-4 sm:mb-6 fade-in-up">
            <h2 className="text-lg sm:text-xl font-bold text-accent mb-1">
              你的 {userInput.targetRole} 能力地图已生成
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              基于你的背景：{userInput.major} · {STAGE_LABELS[userInput.stage]} · 每周 {HOURS_LABELS[userInput.weeklyHours]} · 目标 {userInput.targetRole}
            </p>
            {result.summary && (
              <p className="text-xs sm:text-sm text-ink mt-2 max-w-lg mx-auto">{result.summary}</p>
            )}
          </div>

          {renderResultCommon(totalSkills, coreCount, avgGap, totalWeeks)}
        </div>
      </div>
    );
  };

  // ============ 渲染：探索模式结果页（岗位切换 + 能力地图） ============
  const renderExploreResult = () => {
    if (!recommendData || recommendData.roles.length === 0) return null;

    return (
      <div ref={resultRef} className="min-h-screen pb-16 px-3 sm:pb-20 sm:px-4 pt-4 sm:pt-8">
        <div className="max-w-[960px] mx-auto">
          {/* 顶部摘要 */}
          <div className="text-center mb-4 sm:mb-6 fade-in-up">
            <h2 className="text-lg sm:text-xl font-bold text-accent mb-1">
              为你匹配到 {recommendData.roles.length} 个适配岗位
            </h2>
            <p className="text-xs sm:text-sm text-muted max-w-2xl mx-auto">{recommendData.summary}</p>
          </div>

          {/* 岗位卡片网格 */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
            {recommendData.roles.map((role, i) => {
              const isSelected = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`text-left bg-bg2 border rounded-xl p-4 transition-all hover:shadow-md fade-in-up ${
                    isSelected
                      ? "border-accent ring-2 ring-accent/30 shadow-md"
                      : "border-rule"
                  }`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm sm:text-base font-bold text-ink">{role.title}</span>
                    {isSelected && (
                      <span
                        className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full text-white shrink-0 ml-2"
                        style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
                      >
                        当前查看
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted mb-2 leading-relaxed">{role.brief}</p>
                  <p className="text-xs text-accent2 mb-3 italic">"{role.pitch}"</p>
                  {role.matchReasons.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {role.matchReasons.map((r, j) => (
                        <span
                          key={j}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* 选中岗位的完整能力地图 */}
          {currentRole && activeResult && (
            <div className="fade-in-up">
              <div className="text-center mb-4">
                <h3 className="text-base sm:text-lg font-bold text-ink">
                  {currentRole.title} · 完整能力地图
                </h3>
                {activeResult.summary && (
                  <p className="text-xs sm:text-sm text-muted mt-1 max-w-2xl mx-auto">
                    {activeResult.summary}
                  </p>
                )}
              </div>

              {renderResultCommon(
                activeResult.skills.length,
                activeResult.skills.filter((s) => s.category === "core").length,
                (activeResult.skills.reduce((sum, s) => sum + (s.targetLevel - s.currentLevel), 0) / activeResult.skills.length).toFixed(1),
                activeResult.roadmap.reduce((sum, r) => {
                  const match = r.duration.match(/(\d+)/);
                  return sum + (match ? parseInt(match[1]) : 0);
                }, 0)
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============ 共用：能力地图 + 学习路线 ============
  const renderResultCommon = (
    totalSkills: number,
    coreCount: number,
    avgGap: string,
    totalWeeks: number
  ) => (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6 fade-in-up" style={{ animationDelay: "100ms" }}>
        {[
          { label: "总能力项", value: totalSkills },
          { label: "核心能力", value: coreCount },
          { label: "平均差距", value: avgGap },
          { label: "预计周期", value: `${totalWeeks}周` },
        ].map((stat) => (
          <div key={stat.label} className="bg-bg2 border border-rule rounded-lg p-2 sm:p-3 text-center">
            <div className="text-xl sm:text-2xl font-bold text-accent">{stat.value}</div>
            <div className="text-xs text-muted">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-bg2 border border-rule rounded-lg p-3 sm:p-4 fade-in-up" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-ink">能力雷达图</h3>
            <span className="text-xs text-muted hidden sm:inline">点击能力点查看详情</span>
          </div>
          {radarOption && (
            <ReactECharts
              option={radarOption}
              style={{ height: 280, width: "100%" }}
              onEvents={{
                click: (params: { name?: string }) => {
                  if (params.name) handleRadarClick(params.name);
                },
              }}
            />
          )}
        </div>

        <div className="fade-in-up" style={{ animationDelay: "300ms" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink">能力详情</h3>
            <div className="flex gap-1 sm:gap-1.5 flex-wrap">
              {[
                { key: "all", label: "全部" },
                { key: "core", label: "核心" },
                { key: "auxiliary", label: "辅助" },
                { key: "bonus", label: "加分" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`text-xs px-2 sm:px-2.5 py-1 rounded-full transition-colors ${
                    activeCategory === tab.key
                      ? "bg-accent text-white"
                      : "bg-bg3 text-muted hover:bg-rule"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 sm:space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
            {filteredSkills.map((skill, i) => renderSkillCard(skill, i))}
          </div>
        </div>
      </div>

      <div className="bg-bg2 border border-rule rounded-lg p-4 sm:p-6 fade-in-up" style={{ animationDelay: "400ms" }}>
        <h3 className="text-sm font-semibold text-ink mb-1">学习路线</h3>
        <p className="text-xs text-muted mb-4">点击每个阶段查看具体任务</p>
        {renderRoadmap()}
      </div>

      <div className="flex gap-3 mt-4 sm:mt-6 justify-center fade-in-up" style={{ animationDelay: "500ms" }}>
        <button
          onClick={handleReset}
          className="px-4 sm:px-6 py-2.5 rounded-lg border border-rule text-sm font-semibold text-ink hover:bg-bg3 transition-colors"
        >
          重新探索
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 sm:px-6 py-2.5 rounded-lg text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          style={{ background: "linear-gradient(135deg, #6366f1, #14b8a6)" }}
        >
          打印 / 导出
        </button>
      </div>
    </>
  );

  return (
    <main className="flex-1">
      {view === "form" && renderDirectForm()}
      {view === "recommend-form" && renderExploreForm()}
      {view === "loading" && renderLoading(LOADING_STEPS)}
      {view === "recommend-loading" && renderLoading(LOADING_RECOMMEND_STEPS)}
      {view === "result" && renderDirectResult()}
      {view === "recommend-result" && renderExploreResult()}
    </main>
  );
}
