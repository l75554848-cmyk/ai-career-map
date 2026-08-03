// 阶段一：岗位匹配 LLM 接口
import { callDeepSeek, callWithFallback } from "../deepseek";
import { PHASE1_SYSTEM_PROMPT } from "../../data/prompts/phase1-job-match";
import { matchDirection } from "../ruleEngine";

export interface JobMatchInput {
  major: string;
  interests: string;
  skills: string;
  personality: string;
  dislikes: string;
  careerExpectation: string;
}

export interface JobMatchResult {
  jobName: string;
  matchReason: string;
  dailyWork: string;
  coreSkills: string[];
  matchType: string;
}

// LLM matchType -> 前端 direction 标签
function matchTypeToDirection(matchType: string): "专业核心" | "交叉探索" | "技能迁移" {
  if (matchType.includes("对口") || matchType.includes("核心")) return "专业核心";
  if (matchType.includes("技能") || matchType.includes("迁移")) return "技能迁移";
  return "交叉探索";
}

function buildUserPrompt(input: JobMatchInput): string {
  return `请根据以下信息推荐3-5个岗位：

【专业】${input.major}
【兴趣】${input.interests || "无"}
【已有技能】${input.skills || "无"}
【性格】${input.personality || "无"}
【不喜欢的内容】${input.dislikes || "无"}
【期望职业方向】${input.careerExpectation || "无"}

请严格按JSON格式返回，包含 "jobs" 数组。`;
}

export async function matchJobsByLLM(
  input: JobMatchInput
): Promise<{ jobs: any[] }> {
  const result = await callDeepSeek(PHASE1_SYSTEM_PROMPT, buildUserPrompt(input), {
    cacheKey: `jobmatch_${input.major}_${input.interests}_${input.skills}`,
  });

  // 转换 LLM 输出 -> 前端渲染所需格式
  // reasons 只放匹配理由，dailyWork/coreSkills 通过独立字段在详情区展示，不重复
  const jobs = (result.jobs || []).map((j: JobMatchResult) => ({
    jobName: j.jobName,
    direction: matchTypeToDirection(j.matchType),
    reasons: j.matchReason ? [j.matchReason] : [],
    // 保留 LLM 原始字段，供详情页使用
    matchReason: j.matchReason,
    dailyWork: j.dailyWork,
    coreSkills: j.coreSkills || [],
    matchType: j.matchType,
  }));

  return { jobs };
}

export async function matchJobsWithFallback(
  input: JobMatchInput,
  ruleInput: Parameters<typeof matchDirection>[0]
): Promise<{ data: { jobs: any[] }; source: "llm" | "fallback" }> {
  return callWithFallback(
    () => matchJobsByLLM(input),
    () => {
      const result = matchDirection(ruleInput);
      return { jobs: result.jobs };
    }
  );
}
