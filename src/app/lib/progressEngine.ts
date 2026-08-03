// 模块七 & 模块八核心逻辑
// - 进度追踪（任务勾选、阶段完成、整体进度、进度恢复）
// - 能力分数历史（三线雷达图、单项更新、关联任务、差距联动）

import type {
  ProgressData,
  AssessmentHistory,
  GapItem,
  Task,
  TaskObject,
} from "../types";

// ============ 模块九：任务颗粒度工具函数（向下兼容字符串/对象） ============

export function getTaskName(task: Task): string {
  return typeof task === "string" ? task : task.name;
}

export type TaskDetail = {
  name: string;
  hours: number | null;
  scope: string | null;
  deliverable: string | null;
};

export function getTaskDetail(task: Task): TaskDetail {
  if (typeof task === "string") {
    return { name: task, hours: null, scope: null, deliverable: null };
  }
  const obj = task as TaskObject;
  return {
    name: obj.name,
    hours: obj.hours ?? null,
    scope: obj.scope ?? null,
    deliverable: obj.deliverable ?? null,
  };
}

/** 是否为对象格式（需要展示"详情"展开按钮） */
export function hasTaskDetail(task: Task): boolean {
  if (typeof task === "string") return false;
  const d = getTaskDetail(task);
  return !!(d.scope || d.deliverable || d.hours);
}

// ============ 模块七：时间线进度追踪 ============

/**
 * 根据路线图初始化进度数据
 * @param phases 路线图阶段列表（每个阶段含 phase 和 tasks）
 */
export function initProgress(
  phases: { phase: string; tasks: Task[] }[]
): ProgressData {
  const progress: ProgressData = {
    phases: {},
    lastVisitedPhase: phases[0]?.phase || "",
    lastVisitedTime: new Date().toISOString(),
  };
  for (const stage of phases) {
    progress.phases[stage.phase] = {};
    for (const task of stage.tasks) {
      // 模块九：使用 getTaskName 兼容字符串和对象两种格式
      const taskName = getTaskName(task);
      progress.phases[stage.phase][taskName] = false;
    }
  }
  return progress;
}

/**
 * 切换某任务的勾选状态
 * 返回新进度对象，并更新 lastVisitedPhase 为下一个未完成阶段
 */
export function toggleTask(
  progress: ProgressData,
  phase: string,
  taskName: string
): ProgressData {
  const phaseData = progress.phases[phase];
  if (!phaseData) return progress;

  const next: ProgressData = {
    ...progress,
    phases: {
      ...progress.phases,
      [phase]: { ...phaseData, [taskName]: !phaseData[taskName] },
    },
  };

  // 如果勾选了，把 lastVisitedPhase 推进到第一个还有未完成任务的阶段
  if (next.phases[phase][taskName]) {
    const nextPhase = findNextIncompletePhase(next);
    if (nextPhase) next.lastVisitedPhase = nextPhase;
  } else {
    // 取消勾选，把当前阶段设为 lastVisitedPhase
    next.lastVisitedPhase = phase;
  }
  next.lastVisitedTime = new Date().toISOString();
  return next;
}

/**
 * 判断某阶段是否所有任务都已完成
 */
export function isPhaseComplete(
  progress: ProgressData,
  phase: string,
  tasks: Task[]
): boolean {
  const phaseData = progress.phases[phase];
  if (!phaseData) return false;
  return tasks.every((task) => phaseData[getTaskName(task)] === true);
}

/**
 * 计算整体完成率
 * 返回 { completed, total, percent }
 */
export function getCompletionRate(progress: ProgressData): {
  completed: number;
  total: number;
  percent: number;
} {
  let total = 0;
  let completed = 0;
  for (const phase of Object.keys(progress.phases)) {
    const phaseData = progress.phases[phase];
    if (!phaseData) continue;
    for (const val of Object.values(phaseData)) {
      total++;
      if (val === true) completed++;
    }
  }
  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

/**
 * 找到第一个还有未完成任务的阶段
 * @param progress 进度数据
 */
export function findNextIncompletePhase(progress: ProgressData): string | null {
  const order = Object.keys(progress.phases);
  for (const phase of order) {
    const phaseData = progress.phases[phase];
    if (!phaseData) continue;
    const allDone = Object.values(phaseData).every((v) => v === true);
    if (!allDone) return phase;
  }
  return null; // 全部完成
}

// ============ 模块八：能力分数更新与雷达图演进 ============

/**
 * 用初始自评分数初始化 assessmentHistory
 * 每个能力项的第一条记录 source = "initial"
 */
export function initAssessmentHistory(
  skillNames: string[],
  initialLevels: Record<string, number>
): AssessmentHistory {
  const history: AssessmentHistory = {};
  const now = new Date().toISOString();
  for (const name of skillNames) {
    history[name] = [
      { score: initialLevels[name] ?? 1, time: now, source: "initial" },
    ];
  }
  return history;
}

export type RadarSeriesConfig = {
  indicators: { name: string; max: number }[];
  series: {
    name: string;
    data: number[];
    lineStyle: Record<string, unknown>;
    areaStyle: Record<string, unknown>;
    symbol?: string;
    symbolSize?: number;
  }[];
};

/**
 * 生成三线叠加的雷达图数据：初始评估（灰虚线）→ 上次更新（半透明）→ 当前水平（实色）
 */
export function getRadarSeries(
  assessmentHistory: AssessmentHistory,
  gaps: GapItem[]
): RadarSeriesConfig {
  const indicators = gaps.map((g) => ({ name: g.name, max: 5 }));

  // 初始评估：每个能力项的第一条记录
  const initialData = gaps.map((g) => {
    const list = assessmentHistory[g.name];
    return list && list.length > 0 ? list[0].score : 1;
  });

  // 当前水平：每个能力项的最后一条记录
  const currentData = gaps.map((g) => {
    const list = assessmentHistory[g.name];
    return list && list.length > 0 ? list[list.length - 1].score : 1;
  });

  // 上次更新：倒数第二条记录（如果只有一条，则与当前相同）
  const previousData = gaps.map((g) => {
    const list = assessmentHistory[g.name];
    if (!list) return 1;
    if (list.length >= 2) return list[list.length - 2].score;
    return list.length === 1 ? list[0].score : 1;
  });

  // 是否有更新记录（决定是否显示"上次更新"线）
  const hasUpdate = gaps.some((g) => {
    const list = assessmentHistory[g.name];
    return list && list.length >= 2;
  });

  const series: RadarSeriesConfig["series"] = [
    {
      name: "初始评估",
      data: initialData,
      lineStyle: { type: "dashed", color: "#94a3b8", width: 1.5 },
      areaStyle: { opacity: 0 },
    },
  ];

  if (hasUpdate) {
    series.push({
      name: "上次更新",
      data: previousData,
      lineStyle: { opacity: 0.35, color: "#6366f1", width: 1.5 },
      areaStyle: { opacity: 0.08, color: "#6366f1" },
    });
  }

  series.push({
    name: "当前水平",
    data: currentData,
    lineStyle: { color: "#6366f1", width: 2.5 },
    areaStyle: { opacity: 0.25, color: "#6366f1" },
    symbol: "circle",
    symbolSize: 6,
  });

  return { indicators, series };
}

/**
 * 推送一条新的能力分数更新记录
 */
export function pushSkillScore(
  history: AssessmentHistory,
  skillName: string,
  newScore: number
): AssessmentHistory {
  const next: AssessmentHistory = { ...history };
  const list = next[skillName] ? [...next[skillName]] : [];
  list.push({
    score: newScore,
    time: new Date().toISOString(),
    source: "update",
  });
  next[skillName] = list;
  return next;
}

/**
 * 获取某能力项关联的学习任务及其完成情况
 */
export function getRelatedTasks(
  skillName: string,
  roadmap: {
    phases: { phase: string; tasks: Task[]; related_skills?: string[] }[];
  },
  progress: ProgressData
): { phase: string; taskName: string; isDone: boolean }[] {
  const related: { phase: string; taskName: string; isDone: boolean }[] = [];
  for (const stage of roadmap.phases) {
    if (!stage.related_skills || !stage.related_skills.includes(skillName)) continue;
    for (const task of stage.tasks) {
      const taskName = getTaskName(task);
      const isDone = progress.phases[stage.phase]?.[taskName] === true;
      related.push({ phase: stage.phase, taskName, isDone });
    }
  }
  return related;
}

/**
 * 计算阶段是否"已达成"——关联的所有能力差距都 ≤1
 */
export function isStageAchieved(
  stage: { related_skills?: string[] },
  gaps: GapItem[]
): boolean {
  if (!stage.related_skills || stage.related_skills.length === 0) return false;
  for (const skillName of stage.related_skills) {
    const gap = gaps.find((g) => g.name === skillName);
    if (!gap) continue;
    if (gap.gap > 1) return false;
  }
  return true;
}

/**
 * 重新计算 GapItem 的差距和优先级（用更新后的 currentLevels）
 */
export function recalcGaps(
  gaps: GapItem[],
  currentLevels: Record<string, number>
): GapItem[] {
  return gaps.map((g) => {
    const current = currentLevels[g.name] ?? g.current;
    const gap = Math.max(0, g.target - current);
    const priority: "high" | "medium" | "low" =
      gap >= 3 ? "high" : gap === 2 ? "medium" : "low";
    return {
      ...g,
      current,
      gap,
      priority,
      gapText:
        gap === 0
          ? "已达标，保持节奏"
          : gap >= 3
          ? `差距较大，需从 L${current} 提升至 L${g.target}`
          : `差距 ${gap} 级，继续推进`,
    };
  });
}
