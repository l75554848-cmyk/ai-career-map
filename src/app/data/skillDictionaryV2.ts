// V2 标准技能字典（Skill Dictionary）
// 标准化技能命名，支持别名识别与岗位关联
// 这是"能力复用"的基础设施：技能集中定义，多岗位引用

export type SkillCategory = "AI" | "Web" | "Programming" | "Data" | "Design" | "Product" | "Business" | "SoftSkill" | "Domain";

export type SkillLevel = 1 | 2 | 3 | 4 | 5; // ⭐1~5

export type SkillEntry = {
  id: string;              // 唯一 ID，如 "AI001"
  name: string;            // 标准技能名称（Canonical）
  category: SkillCategory; // 一级分类
  subcategory: string;     // 二级分类
  aliases: string[];       // 同义词列表
  relatedCareers: string[];// 关联职业
  level: SkillLevel;       // 推荐掌握度
  description?: string;    // 技能描述（可选）
};

// ============ 基于ONET/ESCO/LinkedIn/MyNextMove权威来源的技能字典 ============
// 所有职业分类依据:
// - ONET: https://www.onetonline.org
// - ESCO: https://esco.ec.europa.eu
// - LinkedIn Jobs: https://www.linkedin.com/jobs
// - MyNextMove: https://www.mynextmove.org

export const SKILL_DICTIONARY: SkillEntry[] = [
  // 技能字典将在后续基于权威来源补充
];

// ============ 索引：别名 → 技能ID ============
const aliasIndex: Map<string, string> = new Map();

for (const entry of SKILL_DICTIONARY) {
  // 标准名也加入索引
  aliasIndex.set(entry.name.toLowerCase(), entry.id);
  // 别名
  for (const alias of entry.aliases) {
    aliasIndex.set(alias.toLowerCase(), entry.id);
  }
}

// ============ API ============

/** 通过别名（含标准名）查找标准技能 */
export function resolveSkillByAlias(input: string): SkillEntry | null {
  if (!input) return null;
  const lower = input.toLowerCase().trim();

  // 1. 精确匹配
  const directId = aliasIndex.get(lower);
  if (directId) {
    return SKILL_DICTIONARY.find((s) => s.id === directId) || null;
  }

  // 2. 子串包含
  for (const [alias, id] of aliasIndex.entries()) {
    if (lower.includes(alias) || alias.includes(lower)) {
      return SKILL_DICTIONARY.find((s) => s.id === id) || null;
    }
  }

  return null;
}

// ============ 程度词识别 ============
// 用户输入"一点 Python"时，Python 的匹配权重应大幅降低
export const PROFICIENCY_MODIFIERS: { keywords: string[]; multiplier: number; label: string }[] = [
  { keywords: ["一点", "一点点", "略懂", "了解", "听说过", "刚学", "刚开始", "刚入门", "基本不"], multiplier: 0.2, label: "入门" },
  { keywords: ["基础", "入门", "初级", "略懂", "简单", "basic"], multiplier: 0.3, label: "基础" },
  { keywords: ["一般", "中等", "普通", "会一点", "用过"], multiplier: 0.5, label: "一般" },
  { keywords: ["熟练", "掌握", "会用", "能", "可以", "proficient"], multiplier: 0.8, label: "熟练" },
  { keywords: ["精通", "擅长", "深入", "高级", "专家", "专家级", "expert", "advanced"], multiplier: 1.0, label: "精通" },
];

/** 解析用户输入，返回 { skill: 标准技能, proficiency: 程度倍率, label: 程度标签 } */
export function parseSkillWithProficiency(input: string): {
  skill: SkillEntry | null;
  proficiency: number;
  label: string;
} {
  if (!input) return { skill: null, proficiency: 0.5, label: "一般" };

  const lower = input.toLowerCase().trim();
  let proficiency = 0.7; // 默认无程度词时按"熟练"算
  let label = "熟练";

  // 检测程度词（按优先级匹配）
  for (const mod of PROFICIENCY_MODIFIERS) {
    for (const kw of mod.keywords) {
      if (lower.includes(kw)) {
        proficiency = mod.multiplier;
        label = mod.label;
        break;
      }
    }
  }

  // 提取技能名（去掉程度词）
  let skillText = input;
  for (const mod of PROFICIENCY_MODIFIERS) {
    for (const kw of mod.keywords) {
      skillText = skillText.replace(new RegExp(kw, "gi"), "").trim();
    }
  }

  const skill = resolveSkillByAlias(skillText);
  return { skill, proficiency, label };
}

/** 批量解析用户输入的技能列表（含程度） */
export function parseSkillsWithProficiency(inputs: string[]): {
  skill: SkillEntry;
  proficiency: number;
  label: string;
}[] {
  const result: { skill: SkillEntry; proficiency: number; label: string }[] = [];
  const seen = new Set<string>();
  for (const input of inputs) {
    const parsed = parseSkillWithProficiency(input);
    if (parsed.skill && !seen.has(parsed.skill.id)) {
      result.push({
        skill: parsed.skill,
        proficiency: parsed.proficiency,
        label: parsed.label,
      });
      seen.add(parsed.skill.id);
    }
  }
  return result;
}

/** 通过 ID 获取标准技能 */
export function getSkillById(id: string): SkillEntry | null {
  return SKILL_DICTIONARY.find((s) => s.id === id) || null;
}

/** 通过标准名获取 */
export function getSkillByName(name: string): SkillEntry | null {
  return SKILL_DICTIONARY.find((s) => s.name === name) || null;
}

/** 获取所有技能 */
export function getAllSkills(): SkillEntry[] {
  return SKILL_DICTIONARY;
}

/** 按分类获取技能 */
export function getSkillsByCategory(category: SkillCategory): SkillEntry[] {
  return SKILL_DICTIONARY.filter((s) => s.category === category);
}

/** 获取技能的关联职业（用于匹配引擎） */
export function getRelatedCareers(skillInput: string): string[] {
  const entry = resolveSkillByAlias(skillInput);
  return entry ? entry.relatedCareers : [];
}

/** 判断技能与岗位的匹配度（基于 Related Careers + 技能 level） */
export function getSkillJobMatchDegree(
  skillInput: string,
  jobName: string
): "高" | "中" | "低" | null {
  const entry = resolveSkillByAlias(skillInput);
  if (!entry) return null;

  // 是否在 Related Careers 列表中
  if (entry.relatedCareers.some((c) => jobName.includes(c) || c.includes(jobName))) {
    return "高";
  }

  // 弱匹配：岗位名与技能的子串关系
  if (
    entry.name.toLowerCase().includes(jobName.toLowerCase()) ||
    jobName.toLowerCase().includes(entry.name.toLowerCase())
  ) {
    return "中";
  }

  return "低";
}
