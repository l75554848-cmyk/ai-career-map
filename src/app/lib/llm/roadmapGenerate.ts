// 阶段二：路线生成 LLM 接口
import { callDeepSeek, callWithFallback } from "../deepseek";
import { PHASE2_SYSTEM_PROMPT } from "../../data/prompts/phase2-roadmap";
import { getJobTemplate, ALL_JOB_NAMES } from "../../data/jobTemplates";
import { generatePersonalizedRoadmap } from "../ruleEngine";

export interface RoadmapGenerateInput {
  jobName: string;
  dailyWork: string;
  coreSkills: string[];
  major: string;
  userSkills: string;
  hoursPerWeek: string;
}

function pickFewShot(jobName: string): any[] {
  const samples: any[] = [];

  const exact = getJobTemplate(jobName);
  if (exact) {
    samples.push({
      jobName: exact.jobName,
      roadmap: exact.baseRoadmap.slice(0, 2),
    });
  }

  if (samples.length < 2) {
    const similar = ALL_JOB_NAMES
      .filter((n) => n !== jobName && (n.includes(jobName) || jobName.includes(n)))
      .slice(0, 1);
    for (const name of similar) {
      const t = getJobTemplate(name);
      if (t) samples.push({ jobName: t.jobName, roadmap: t.baseRoadmap.slice(0, 2) });
    }
  }

  return samples;
}

function buildUserPrompt(input: RoadmapGenerateInput): string {
  const fewShot = pickFewShot(input.jobName);
  const fewShotStr = fewShot.length > 0
    ? JSON.stringify(fewShot[0], null, 2)
    : "无";

  return `请根据以下信息生成学习路线：

【目标岗位】${input.jobName}
【岗位日常】${input.dailyWork}
【核心技能】${input.coreSkills.join("、")}
【用户专业】${input.major}
【现有技能】${input.userSkills || "无"}
【每周可投入时长】${input.hoursPerWeek}小时

参考样例（一份好的路线图长什么样）：
${fewShotStr}

请严格按JSON格式返回。`;
}

export async function generateRoadmapByLLM(
  input: RoadmapGenerateInput
): Promise<any> {
  return callDeepSeek(PHASE2_SYSTEM_PROMPT, buildUserPrompt(input), {
    cacheKey: `roadmap_${input.jobName}_${input.major}_${input.hoursPerWeek}`,
  });
}

export async function generateRoadmapWithFallback(
  input: RoadmapGenerateInput,
  fallbackParams: {
    jobName: string;
    gaps: any[];
    hoursPerWeek: string;
  }
): Promise<{ data: any; source: "llm" | "fallback" }> {
  return callWithFallback(
    () => generateRoadmapByLLM(input),
    () => {
      const template = getJobTemplate(fallbackParams.jobName);
      if (template) {
        return generatePersonalizedRoadmap(
          template.baseRoadmap,
          fallbackParams.gaps,
          parseInt(fallbackParams.hoursPerWeek) || 10
        );
      }
      return { phases: [], totalWeeks: 0 };
    }
  );
}
