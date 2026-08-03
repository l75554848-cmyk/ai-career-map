// 模块十：就绪度检测引擎
// 计算用户当前能力 vs 岗位要求的对标结果，给出量化的就绪度分数

import type {
  ReadinessResult,
  ReadinessGrade,
} from "../types";

// ============ 类型定义 ============

export type ReadinessInput = {
  // 用户当前能力分数（优先用复评 reAssessment，回退到初始自评）
  userScores: Record<string, number>;
  // 岗位要求分数（来自 jobTemplates 的 requiredScores）
  requiredScores: Record<string, number>;
  // 产出物完成率（0-1，来自模块七的进度数据）
  taskCompletionRate: number;
  // 初始自评分数（可选，用于三段对比）
  initialScores?: Record<string, number>;
};

// ============ 核心计算函数 ============

/**
 * 计算就绪度
 * 综合分 = 能力维度平均分（权重 70%）+ 产出物完成度（权重 30%）
 */
export function calculateReadiness(input: ReadinessInput): ReadinessResult {
  const { userScores, requiredScores, taskCompletionRate, initialScores } = input;

  // 维度对齐：只比较两者都有的维度
  const dimensions = Object.keys(requiredScores).filter((k) => k in userScores);

  // 单维度就绪度：用户分 / 要求分，超过 1 按 1 计（封顶 100%）
  const dimensionScores = dimensions.map((d) => {
    const required = requiredScores[d];
    const user = userScores[d];
    if (!required || required <= 0) return 1;
    const ratio = user / required;
    return Math.min(ratio, 1);
  });

  // 能力维度平均分（权重 70%）
  const abilityAvg =
    dimensionScores.length > 0
      ? dimensionScores.reduce((a, b) => a + b, 0) / dimensionScores.length
      : 0;

  // 产出物完成度（权重 30%）
  const completionWeight = Math.max(0, Math.min(1, taskCompletionRate));

  // 综合就绪度：0-100
  const score = Math.round((abilityAvg * 0.7 + completionWeight * 0.3) * 100);

  // 薄弱维度：用户分 < 要求分
  const weakDimensions = dimensions.filter((d) => userScores[d] < requiredScores[d]);

  // 档位判断
  const grade: ReadinessGrade =
    score >= 80 ? "已就绪" : score >= 50 ? "接近就绪" : "待积累";

  // 三段对比数据（初始自评 → 复评 → 岗位要求）
  const dimensionCompare = dimensions.map((name) => ({
    name,
    initial: initialScores?.[name] ?? userScores[name],
    reAssessment: userScores[name],
    required: requiredScores[name],
  }));

  return {
    lastChecked: new Date().toISOString(),
    score,
    grade,
    abilityAvg,
    completionWeight,
    weakDimensions,
    dimensionCompare,
  };
}

// ============ 辅助函数 ============

/**
 * 根据就绪度档位返回报告信息（标题、建议、CTA 文案）
 */
export function getReadinessReport(grade: ReadinessGrade): {
  title: string;
  advice: string;
  cta: string;
} {
  switch (grade) {
    case "已就绪":
      return {
        title: "你的能力已经覆盖该岗位的核心要求",
        advice: "可以开始关注实习机会，优先投递产品驱动型公司",
        cta: "查看投递指南",
      };
    case "接近就绪":
      return {
        title: "基础已经打好，还有 2-3 个维度需要补强",
        advice: "针对薄弱维度做 2-4 周的深化训练，再评估一次",
        cta: "进入深化训练",
      };
    case "待积累":
      return {
        title: "当前阶段以能力积累为主，求职尚早",
        advice: "继续完成当前时间线的剩余任务，3 个月后再复测",
        cta: "继续学习",
      };
  }
}

/**
 * 基于就绪度分数估算"超过 X% 的同方向学习者"
 * 用线性映射：50% → 超过 30%；80% → 超过 60%；100% → 超过 90%
 */
export function getPercentileRank(score: number): number {
  if (score <= 50) return Math.max(5, Math.round(score * 0.6));
  if (score >= 100) return 95;
  // 50-100 线性映射到 30-90
  return Math.round(30 + ((score - 50) / 50) * 60);
}

/**
 * 获取薄弱维度的补强建议
 * 返回每个薄弱维度的当前分、要求分、差距
 */
export function getWeakDimensionDetails(
  weakDimensions: string[],
  userScores: Record<string, number>,
  requiredScores: Record<string, number>
): {
  name: string;
  current: number;
  required: number;
  gap: number;
}[] {
  return weakDimensions.map((name) => ({
    name,
    current: userScores[name] ?? 1,
    required: requiredScores[name] ?? 3,
    gap: Math.max(0, (requiredScores[name] ?? 3) - (userScores[name] ?? 1)),
  }));
}
