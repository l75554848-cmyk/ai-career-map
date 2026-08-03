// 阶段三：就绪度评估 LLM 接口
import { callDeepSeek } from "../deepseek";
import { PHASE3_SYSTEM_PROMPT } from "../../data/prompts/phase3-readiness";

export interface ReadinessReviewInput {
  jobName: string;
  skillRefs: { name: string; targetLevel: number }[];
  userScores: Record<string, number>;
  deliverables: { taskName: string; deliverable: string }[];
}

export interface ReadinessReviewResult {
  overallScore: number;
  grade: string;
  dimensionScores: {
    name: string;
    score: number;
    maxScore: number;
    comment: string;
  }[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  readinessVerdict: string;
  nextAction: string;
}

function buildUserPrompt(input: ReadinessReviewInput): string {
  const skillRefsStr = input.skillRefs
    .map((s) => `${s.name}-${s.targetLevel}`)
    .join("、");

  const userScoresStr = Object.entries(input.userScores)
    .map(([k, v]) => `${k}-${v}`)
    .join("、");

  const deliverablesStr = input.deliverables
    .map((d, i) => `${i + 1}. ${d.taskName}：${d.deliverable}`)
    .join("\n");

  return `请评估以下用户是否达到岗位就绪标准：

【目标岗位】${input.jobName}

【岗位核心技能要求】
${skillRefsStr}

【用户自评分数】
${userScoresStr}

【用户已完成的产出物】
${deliverablesStr || "暂无产出物"}

请按rubric逐维度评分，输出JSON。`;
}

export async function reviewReadinessByLLM(
  input: ReadinessReviewInput
): Promise<ReadinessReviewResult> {
  return callDeepSeek(PHASE3_SYSTEM_PROMPT, buildUserPrompt(input), {
    cacheKey: `readiness_${input.jobName}_${input.deliverables.length}`,
    timeoutMs: 45000,
  });
}
