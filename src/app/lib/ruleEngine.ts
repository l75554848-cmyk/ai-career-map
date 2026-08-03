// V2 规则引擎
// 包含：路径B方向推荐、自评分数映射、差距计算、个性化路线、技能迁移分析

import {
  getJobTemplate,
  ALL_JOB_NAMES,
  type V2Skill,
  type V2RoadmapPhase,
} from "../data/jobTemplates";

import {
  jobSelfAssessmentMap,
} from "../data/assessmentMapping";

import {
  skillTransferMap,
} from "../data/skillTransferMap";

import {
  parseSkillsWithProficiency,
  getSkillJobMatchDegree,
  type SkillEntry,
} from "../data/skillDictionaryV2";

import {
  hiddenAdvantageMap,
} from "../data/hiddenAdvantageMap";

import {
  majorToJobs,
  dislikeToTags,
  jobToRhythms,
  reasonTemplates,
  normalizeMajor,
  extractInterests,
  GENERIC_JOB_POOL,
  skillToJobs,
} from "../data/matchTablesV3";

// ===== 技能迁移适配库（Skill Transfer Library）新能力 =====
import {
  extractSkillHits,
  matchJobsBySkills,
  getLibraryTransfer,
  type SkillJobMatch,
} from "../data/skillTransferLibrary";

// ============ 类型定义 ============

export type DirectionInput = {
  major: string;
  dislikes: string[];
  rhythm: string;
  skills?: string[];  // 已掌握的技能
  extraNote?: string; // 其他信息（自由文本，包含技能描述等）
};

export type DirectionResult = {
  jobs: {
    jobName: string;
    reasons: string[];
    score: number;
    direction: "专业核心" | "交叉探索" | "技能迁移";
  }[];
};

export type SkillLevel = {
  name: string;
  category: "core" | "auxiliary" | "bonus";
  targetLevel: number;
  currentLevel: number;
  gap: number;
  priority: "high" | "medium" | "low";
  gapDescription: string;
};

export type PersonalizedPhase = V2RoadmapPhase & {
  adjustedDuration: string;
  startWeek: number;
  endWeek: number;
};

export type PersonalizedRoadmap = {
  phases: PersonalizedPhase[];
  totalWeeks: number;
};

export type SkillTransferAnalysis = {
  transferable: {
    skill: string;
    degree: "高" | "中" | "低";
    scenario: string;
  }[];
  needStrengthen: {
    name: string;
    gap: number;
    priority: "high" | "medium" | "low";
  }[];
  hiddenAdvantage: string;
};

// ============ 2.1 路径B方向推荐 ============

export function matchDirection(input: DirectionInput): DirectionResult {
  const { major, dislikes, rhythm, skills = [], extraNote = "" } = input;

  // ===== Step 0: 统一提取技能（skills 数组 + extraNote 全文联合提取） =====
  // 使用 skillTransferLibrary 的 extractSkillHits
  const rawSkillsText = [...skills, extraNote].filter(Boolean).join("、");
  const librarySkillHits = extractSkillHits(rawSkillsText);
  // 真实技能命中 = librarySkillHits.length > 0，或者原始 skills 有内容
  const hasRealSkillInput = librarySkillHits.length > 0 || skills.some((s) => s && s.trim());

  // 1. 提取所有相关专业（主专业+兴趣关键词）
  const extractedMajors = extractInterests(major);
  // 主专业 = extractedMajors[0]（用户实际填写的专业）
  // 兴趣专业 = extractedMajors.slice(1)（从关键词提取的兴趣方向）
  const primaryMajor = extractedMajors[0];
  const interestMajors = extractedMajors.slice(1);

  // 2. 专业核心岗位池 = 仅来自用户主专业的岗位
  //    兴趣词派生的不算"专业核心"
  const coreJobSet = new Set<string>();
  let hasSpecificMajor = false;

  if (primaryMajor && majorToJobs[primaryMajor]) {
    hasSpecificMajor = true;
    for (const job of majorToJobs[primaryMajor]) {
      coreJobSet.add(job);
    }
  }

  let mainCandidates: string[];
  if (hasSpecificMajor && coreJobSet.size > 0) {
    mainCandidates = Array.from(coreJobSet);
  } else {
    // 没有专业对口岗位时，不强制匹配，用通用池兜底
    mainCandidates = [...GENERIC_JOB_POOL];
  }

  // 3. 兴趣关键词→岗位池（交叉探索方向的来源）
  //    例如：英语专业 + 关键词"ai"→ 计算机→AI产品经理（交叉探索，不是专业核心）
  const peripheralCandidates: string[] = [];
  for (const m of interestMajors) {
    if (majorToJobs[m]) {
      for (const job of majorToJobs[m]) {
        if (!coreJobSet.has(job)) {
          peripheralCandidates.push(job);
        }
      }
    }
  }

  // 4. 技能关联岗位加入候选池（技能迁移方向的来源）
  //    = 旧 skillToJobs 映射 + 新 library 的 matchJobsBySkills 联合
  const skillCandidates: string[] = [];
  const libraryMatches: Record<string, SkillJobMatch> = {};

  if (hasRealSkillInput) {
    // 4a. 旧的 skillToJobs 映射（兼容保留）
    if (skills.length > 0) {
      const parsedSkills = parseSkillsWithProficiency(skills);
      for (const { skill } of parsedSkills) {
        const jobs = skillToJobs[skill.name];
        if (jobs) {
          for (const job of jobs) {
            skillCandidates.push(job);
          }
        }
        if (skill.relatedCareers) {
          for (const career of skill.relatedCareers) {
            const normalized = career.split("/")[0];
            skillCandidates.push(normalized);
          }
        }
      }
    }

    // 4b. 新：用 library 的 matchJobsBySkills 匹配（从全部 58 岗位中选）
    if (librarySkillHits.length > 0) {
      const matched = matchJobsBySkills(librarySkillHits, ALL_JOB_NAMES);
      for (const m of matched) {
        skillCandidates.push(m.jobName);
        libraryMatches[m.jobName] = m;
      }
    }
  }

  // 5. 合并主推荐 + 周边 + 技能关联（去重）
  const allCandidates = Array.from(new Set([...mainCandidates, ...peripheralCandidates, ...skillCandidates]));

  // 5. 用 dislikes 排除
  const excludeSet = new Set<string>();
  for (const dislike of dislikes) {
    const tags = dislikeToTags[dislike];
    if (tags) {
      for (const tag of tags) {
        excludeSet.add(tag);
      }
    }
  }

  let filtered = allCandidates.filter((job) => !excludeSet.has(job));

  // 第二层兜底：排除后为空→主推荐池（忽略排除）
  if (filtered.length === 0) {
    filtered = [...mainCandidates];
  }

  // 6. 计算综合匹配度（主推荐加成 + 节奏 + 技能[含程度]）
  // 使用 hasRealSkillInput（包含 skills 数组 + extraNote 全文提取的技能命中）
  const scored = filtered.map((jobName) => {
    // 节奏分
    const jobRhythm = jobToRhythms[jobName];
    let rhythmScore = 0;
    if (rhythm && jobRhythm) {
      if (rhythm === jobRhythm) {
        rhythmScore = 3;
      } else if (rhythm === "混合模式" || jobRhythm === "混合模式") {
        rhythmScore = 2;
      } else {
        rhythmScore = 1;
      }
    }

    // 主推荐加成：按 majorToJobs 中的位置阶梯加分
    // 第 1 个岗位最对口（+3），第 2 个次之（+2），第 3 个及以后 +1.5
    const majorJobIndex = primaryMajor
      ? (majorToJobs[primaryMajor] || []).indexOf(jobName)
      : -1;
    let mainBonus = 0;
    const isMainCandidate = coreJobSet.has(jobName);
    if (isMainCandidate) {
      if (majorJobIndex === 0) mainBonus = 3;
      else if (majorJobIndex === 1) mainBonus = 2;
      else mainBonus = 1.5;
    }

    // 技能分（含程度词）= libraryMatches（0~10 归一化） + 旧 skillDictionary 组合
    let skillScore = 0;
    const matchedSkills: string[] = [];

    // ---- 6a. 新适配库优先：libraryMatches 直接提供高质量匹配 ----
    if (hasRealSkillInput) {
      const libMatch = libraryMatches[jobName];
      if (libMatch) {
        // libraryMatch.score 是 0-10 的匹配分，除以 4 换算到原 0~3 量级
        skillScore += (libMatch.score / 4);
        const matchedNames = libMatch.skills;
        for (const sn of matchedNames.slice(0, 4)) {
          const degreeLabel = libMatch.matchDegree; // "高" | "中" | "低"
          matchedSkills.push(`${sn}(适配库·${degreeLabel}匹配)`);
        }
      }
    }

    // ---- 6b. 旧字典 + skillTransferMap 补充（适配库没覆盖的情况保留）----
    if (hasRealSkillInput && skills.length > 0) {
      const parsedSkills = parseSkillsWithProficiency(skills);

      for (const { skill: resolved, proficiency, label } of parsedSkills) {
        // 1. 优先用 SkillDictionary
        const dictDegree = getSkillJobMatchDegree(resolved.name, jobName);
        let degree: "高" | "中" | "低" | null = dictDegree;

        // 2. 回退到 skillTransferMap
        if (!degree || degree === "低") {
          const transfer = skillTransferMap[resolved.name];
          if (transfer && transfer[jobName]) {
            degree = transfer[jobName].degree;
          }
        }

        if (degree) {
          // 程度倍率 × 技能 level 加权
          const levelWeight = resolved.level / 5;
          const finalMultiplier = proficiency * levelWeight;
          if (degree === "高") {
            skillScore += 3 * finalMultiplier;
            matchedSkills.push(`${resolved.name}(${label}·高匹配)`);
          } else if (degree === "中") {
            skillScore += 2 * finalMultiplier;
            matchedSkills.push(`${resolved.name}(${label}·中匹配)`);
          } else {
            skillScore += 1 * finalMultiplier;
            matchedSkills.push(`${resolved.name}(${label}·低匹配)`);
          }
        }
      }
    }

    // ---- 6c. extraNote 命中的 librarySkillHits：再叠加一次基础分（没被 libraryMatches 覆盖的岗位）----
    if (hasRealSkillInput && !libraryMatches[jobName] && librarySkillHits.length > 0) {
      for (const hit of librarySkillHits) {
        const t = getLibraryTransfer(hit.name, jobName);
        if (t) {
          const base = t.degree === "高" ? 2 : t.degree === "中" ? 1.2 : 0.5;
          const w = hit.level / 5;
          // 只加基础分（避免超过 libraryMatches），不超过 0.5 × level
          skillScore += Math.min(base * w, 1.0);
          if (!matchedSkills.some((ms) => ms.startsWith(hit.name))) {
            matchedSkills.push(`${hit.name}(${t.degree}迁移)`);
          }
        }
      }
    }

    // 综合分 = 主推荐加成 + 节奏 + 技能×1.5
    // 主推荐保底 2 分 > 技能"基础"级别(<0.5) 的贡献，确保核心专业岗位不被技能淹没
    const totalScore = mainBonus + rhythmScore + skillScore * 1.5;
    return {
      jobName,
      rhythmScore,
      skillScore,
      matchedSkills,
      mainBonus,
      isMainCandidate,
      totalScore,
    };
  });

  scored.sort((a, b) => b.totalScore - a.totalScore);

  // 第三层兜底
  const hasAnyMatch = scored.some((s) => s.totalScore >= 2);
  let finalJobs: typeof scored;
  if (!hasAnyMatch && scored.length < 3) {
    const additional = GENERIC_JOB_POOL.filter(
      (j) => !scored.some((s) => s.jobName === j)
    );
    const shuffled = additional.sort(() => Math.random() - 0.5);
    finalJobs = [
      ...scored,
      ...shuffled.slice(0, 3 - scored.length).map((j) => ({
        jobName: j,
        rhythmScore: 0,
        skillScore: 0,
        matchedSkills: [],
        mainBonus: 0,
        isMainCandidate: false,
        totalScore: 0,
      })),
    ];
  } else {
    finalJobs = scored;
  }

  // 7. 结构化推荐：2~3 个方向，每个方向必须有充分理由才展示
  //    - 专业核心：必须来自主专业池（isMainCandidate=true）
  //    - 交叉探索：必须来自兴趣关键词派生的专业池（且至少有 1 个 interestMajor 命中）
  //    - 技能迁移：必须有真实技能输入 + 技能匹配分 > 0，禁止兜底硬塞
  const mainMajorJobs = finalJobs.filter((s) => s.isMainCandidate);
  const otherJobs = finalJobs.filter((s) => !s.isMainCandidate);

  // 交叉探索：来自兴趣关键词扩展的专业池
  const crossJobs = otherJobs.filter((s) => {
    return interestMajors.some((m) => majorToJobs[m]?.includes(s.jobName));
  });
  // 技能迁移：**必须** 有真实技能输入且 skillScore > 0，否则不生成技能迁移方向
  // （禁止从 GENERIC_JOB_POOL 或其他方向兜底硬塞"技能迁移"标签）
  const transferJobs = otherJobs.filter((s) => {
    const notInMajorPool = !interestMajors.some((m) => majorToJobs[m]?.includes(s.jobName));
    // 使用 hasRealSkillInput（包含 extraNote 提取的技能命中）
    const hasRealSkillMatch = hasRealSkillInput && s.skillScore > 0 && s.matchedSkills.length > 0;
    return notInMajorPool && hasRealSkillMatch;
  });

  // 依次入列，不强制凑数
  const top3: typeof scored = [];
  if (mainMajorJobs.length > 0) top3.push(mainMajorJobs[0]);
  if (crossJobs.length > 0) top3.push(crossJobs[0]);
  if (transferJobs.length > 0) top3.push(transferJobs[0]);

  // 如果没有技能输入，但有足够多的交叉探索 / 专业核心候选，可以补充第 2 个同方向
  // 但方向标签要据实标记，不伪造"技能迁移"
  if (top3.length < 3) {
    if (crossJobs.length > 1 && !top3.includes(crossJobs[1])) top3.push(crossJobs[1]);
    else if (mainMajorJobs.length > 1 && !top3.includes(mainMajorJobs[1])) top3.push(mainMajorJobs[1]);
  }

  // 8. 为每个岗位分配"方向"标签（有充分依据才标记技能迁移，否则据实标注为专业核心/交叉探索/综合推荐）
  type DirectionTag = "专业核心" | "交叉探索" | "技能迁移";
  const jobDirectionMap = (jobName: string, isMain: boolean, matchedCnt: number, score: number): DirectionTag => {
    if (isMain) return "专业核心";

    // 有兴趣专业命中 → 交叉探索
    for (const m of interestMajors) {
      if (majorToJobs[m]?.includes(jobName)) return "交叉探索";
    }

    // **只有** 真实技能匹配存在（hasRealSkillInput + 有匹配条目 + 分数>0）才标"技能迁移"
    if (hasRealSkillInput && matchedCnt > 0 && score > 0) return "技能迁移";

    // 其余回落到"交叉探索"（避免凭空出现"技能迁移"标签）
    return "交叉探索";
  };

  const jobs = top3.map(({ jobName, rhythmScore, skillScore, matchedSkills, isMainCandidate, mainBonus }) => {
    const reasons: string[] = [];
    const direction = jobDirectionMap(jobName, isMainCandidate, matchedSkills.length, skillScore);

    // 专业匹配理由
    if (direction === "专业核心") {
      const templates = reasonTemplates["专业对口"];
      const template = templates[Math.floor(Math.random() * templates.length)];
      reasons.push(
        template.replace("{major}", primaryMajor || major).replace("{job}", jobName)
      );
    } else if (direction === "交叉探索") {
      const interestMajor = interestMajors.find(
        (m) => majorToJobs[m]?.includes(jobName)
      );
      if (interestMajor) {
        reasons.push(
          `结合你的"${primaryMajor}"专业背景和"${interestMajor}"方向兴趣，${jobName}是一个值得探索的交叉方向`
        );
      } else {
        // 非兴趣专业池命中但仍进入 top3 → 来自主专业的补充项，重新描述理由
        if (coreJobSet.has(jobName)) {
          reasons.push(`${jobName}同样来自你的"${primaryMajor}"专业核心岗位池，是值得对比的备选方向`);
        } else {
          reasons.push(`基于你的整体偏好，${jobName}是一个值得探索的延伸方向`);
        }
      }
    } else {
      // 技能迁移（有真实匹配）
      reasons.push(`你掌握的技能与${jobName}的核心要求有较好的可迁移性，是值得考虑的转型方向`);
    }

    // 技能匹配理由（只在有真实匹配时展示）
    if (matchedSkills.length > 0) {
      const skillsStr = matchedSkills.slice(0, 3).join("、");
      reasons.push(`你掌握的 ${skillsStr} 与该岗位相关`);
    }

    // 节奏匹配理由
    if (rhythmScore >= 2 && rhythm) {
      const templates = reasonTemplates["节奏匹配"];
      const template = templates[Math.floor(Math.random() * templates.length)];
      reasons.push(
        template.replace("{rhythm}", rhythm).replace("{job}", jobName)
      );
    }

    // 兜底
    if (reasons.length === 0) {
      const templates = reasonTemplates["综合推荐"];
      const template = templates[Math.floor(Math.random() * templates.length)];
      reasons.push(
        template.replace("{major}", major).replace("{job}", jobName)
      );
    }

    return {
      jobName,
      reasons,
      score: mainBonus + rhythmScore + skillScore,
      direction,
    };
  });

  return { jobs };
}

// ============ 2.2 自评分数映射 ============

export function mapAssessmentToSkills(
  assessmentScores: Record<string, number>,
  jobName: string
): Record<string, number> {
  const template = getJobTemplate(jobName);
  if (!template) return {};

  const mapping = jobSelfAssessmentMap[jobName];
  if (!mapping) return {};

  const skillLevels: Record<string, number> = {};

  // 初始化所有能力项为默认1
  for (const skill of template.skills) {
    skillLevels[skill.name] = 1;
  }

  // 遍历每个维度，映射到能力项，取最高分
  for (const [dimension, score] of Object.entries(assessmentScores)) {
    const mappedSkills = mapping[dimension];
    if (!mappedSkills) continue;

    for (const skillName of mappedSkills) {
      if (skillLevels[skillName] !== undefined) {
        skillLevels[skillName] = Math.max(skillLevels[skillName], score);
      }
    }
  }

  return skillLevels;
}

// ============ 2.3 差距计算 ============

export function calculateGaps(
  skills: V2Skill[],
  currentLevels: Record<string, number>
): SkillLevel[] {
  return skills.map((skill) => {
    const current = currentLevels[skill.name] ?? 1;
    const gap = Math.max(0, skill.targetLevel - current);
    const priority: "high" | "medium" | "low" =
      gap >= 3 ? "high" : gap === 2 ? "medium" : "low";

    return {
      name: skill.name,
      category: skill.category,
      targetLevel: skill.targetLevel,
      currentLevel: current,
      gap,
      priority,
      gapDescription: skill.gap,
    };
  });
}

// ============ 2.4 个性化路线 ============

export function generatePersonalizedRoadmap(
  baseRoadmap: V2RoadmapPhase[],
  gaps: SkillLevel[],
  hoursPerWeek: number
): PersonalizedRoadmap {
  // 注意：不改变 baseRoadmap 的原始学习顺序
  // 学习路径有先后逻辑（如：产品思维→技术基础→数据调研→项目实战），不能按差距大小重排

  // 1. 根据每周时间调整时长（保持原始顺序）
  const sortedPhases = baseRoadmap.map((phase) => {
    const baseWeeks = parseDurationWeeks(phase.defaultDuration);
    let adjustedWeeks: number;

    if (hoursPerWeek < 10) {
      adjustedWeeks = Math.ceil(baseWeeks * 2);
    } else if (hoursPerWeek > 20) {
      adjustedWeeks = Math.ceil(baseWeeks * 0.75);
    } else {
      adjustedWeeks = baseWeeks;
    }

    return {
      ...phase,
      adjustedDuration: `${adjustedWeeks}周`,
      adjustedWeeks,
    };
  });

  // 3. 重新计算累计周数
  let currentWeek = 1;
  const phases: PersonalizedPhase[] = sortedPhases.map((phase) => {
    const startWeek = currentWeek;
    const endWeek = currentWeek + phase.adjustedWeeks - 1;
    currentWeek = endWeek + 1;

    return {
      phase: phase.phase,
      goal: phase.goal,
      tasks: phase.tasks,
      related_skills: phase.related_skills,
      defaultDuration: phase.defaultDuration,
      adjustedDuration: phase.adjustedDuration,
      startWeek,
      endWeek,
      projects: phase.projects,
      resources: phase.resources,
    };
  });

  return {
    phases,
    totalWeeks: currentWeek - 1,
  };
}

/** 解析 "3周" → 3，默认4 */
function parseDurationWeeks(duration: string): number {
  const match = duration.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 4;
}

// ============ 2.5 技能迁移分析 ============

export function analyzeSkillTransfer(
  skills: string[],
  jobName: string,
  major: string,
  assessmentScores: Record<string, number>,
  extraNote?: string // 支持传入其他信息（自由文本）
): SkillTransferAnalysis {
  // 0. 先用适配库从 skills + extraNote 提取技能（覆盖更广、更精准）
  const rawText = [...skills, extraNote || ""].filter(Boolean).join("、");
  const libHits = extractSkillHits(rawText);
  const libSkillNames = new Set(libHits.map((h) => h.name));

  // 1. 可迁移能力（优先适配库 getLibraryTransfer，回退 skillTransferMap）
  const transferable: SkillTransferAnalysis["transferable"] = [];
  const seen = new Set<string>();

  // 1a. 适配库优先（从 extraNote + skills 中命中的技能）
  for (const hit of libHits) {
    const t = getLibraryTransfer(hit.name, jobName);
    if (t && (t.degree === "高" || t.degree === "中")) {
      transferable.push({
        skill: hit.name,
        degree: t.degree,
        scenario: t.scenario,
      });
      seen.add(hit.name);
    }
  }

  // 1b. 回退旧 skillTransferMap（补充适配库没覆盖的技能）
  for (const skill of skills) {
    if (seen.has(skill)) continue;
    const jobMap = skillTransferMap[skill];
    if (jobMap && jobMap[jobName]) {
      const entry = jobMap[jobName];
      if (entry.degree === "高" || entry.degree === "中") {
        transferable.push({
          skill,
          degree: entry.degree,
          scenario: entry.scenario,
        });
        seen.add(skill);
      }
    }
  }

  // 按迁移度排序（高 > 中 > 低）
  const degreeOrder: Record<string, number> = { "高": 3, "中": 2, "低": 1 };
  transferable.sort((a, b) => degreeOrder[b.degree] - degreeOrder[a.degree]);

  // 2. 需补强能力（差距最大的3-5项）
  const template = getJobTemplate(jobName);
  let needStrengthen: SkillTransferAnalysis["needStrengthen"] = [];

  if (template) {
    const currentLevels = mapAssessmentToSkills(assessmentScores, jobName);
    const gaps = calculateGaps(template.skills, currentLevels);
    const sortedGaps = gaps
      .filter((g) => g.gap > 0)
      .sort((a, b) => b.gap - a.gap);
    needStrengthen = sortedGaps.slice(0, 5).map((g) => ({
      name: g.name,
      gap: g.gap,
      priority: g.priority,
    }));
  }

  // 3. 隐藏优势（从 hiddenAdvantageMap 查找，兜底用高分维度）
  let hiddenAdvantage = "";

  // 标准化专业名
  const standardMajor = normalizeMajor(major);
  if (standardMajor && hiddenAdvantageMap[standardMajor]?.[jobName]) {
    hiddenAdvantage = hiddenAdvantageMap[standardMajor][jobName];
  }

  // 兜底：用高分维度生成
  if (!hiddenAdvantage) {
    const highScoreDimensions = Object.entries(assessmentScores)
      .filter(([, score]) => score >= 4)
      .map(([dim]) => dim);

    if (highScoreDimensions.length > 0) {
      hiddenAdvantage = `你在${highScoreDimensions.slice(0, 2).join("和")}方面表现出色，这些能力在${jobName}中是可以发挥的独特优势`;
    } else {
      hiddenAdvantage = `你的综合能力基础良好，通过系统学习可以快速适应${jobName}的要求`;
    }
  }

  return {
    transferable,
    needStrengthen,
    hiddenAdvantage,
  };
}
