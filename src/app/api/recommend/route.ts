import { NextRequest, NextResponse } from "next/server";
import { GenerateResult } from "../../types";
import { TEMPLATES, Template, genericFallback } from "../../lib/templates";

export type RecommendRole = {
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

export type RecommendResponse = {
  summary: string;
  roles: RecommendRole[];
};

/**
 * 专业大类 → 具体岗位方向映射
 * 当模板库没有直接匹配时，根据专业关键词推荐具体岗位
 */
const MAJOR_CAREER_MAP: { keywords: string[]; roles: { title: string; brief: string; reason: string }[] }[] = [
  {
    keywords: ["管理", "行政管理", "公共管理", "工商管理", "企业管理"],
    roles: [
      { title: "人力资源专员", brief: "负责招聘、培训、绩效等人力资源模块", reason: "管理专业对组织行为和人力资源有系统认知" },
      { title: "运营专员", brief: "负责产品日常运营、用户增长和活动策划", reason: "管理学的协调和执行能力可直接迁移到运营" },
      { title: "公务员 / 事业单位", brief: "公共部门的行政与管理岗位", reason: "公共管理专业最对口的方向" },
    ],
  },
  {
    keywords: ["经济", "国际经济", "贸易", "国际经济与贸易", "经贸"],
    roles: [
      { title: "跨境电商运营", brief: "负责海外市场选品、店铺运营和推广", reason: "国际贸易背景契合跨境电商业务" },
      { title: "国际采购 / 外贸跟单", brief: "负责国际供应链采购和订单管理", reason: "贸易专业的进出口知识直接适用" },
      { title: "行业研究分析师", brief: "分析宏观经济和行业趋势", reason: "经济学训练的分析能力可迁移到研究岗" },
    ],
  },
  {
    keywords: ["金融", "财会", "会计", "财务管理", "审计", "税务"],
    roles: [
      { title: "财务分析师", brief: "负责财务报表分析和预算管理", reason: "财务会计专业直接对口" },
      { title: "审计 / 风控专员", brief: "负责企业内控审计和风险管理", reason: "审计和风控是财会专业的核心方向" },
      { title: "投资分析师", brief: "负责投资项目尽调和估值分析", reason: "金融背景的资本市场方向" },
    ],
  },
  {
    keywords: ["人文", "社科", "社会学", "哲学", "历史", "政治", "国际关系", "汉语言", "中文"],
    roles: [
      { title: "新媒体运营 / 内容编辑", brief: "负责内容策划、撰写和社群运营", reason: "人文学科的写作和思辨能力是内容工作的核心" },
      { title: "用户研究分析师", brief: "通过访谈和调研洞察用户需求", reason: "社会学/心理学方法论可直接迁移" },
      { title: "人力资源 / 企业文化", brief: "负责员工关系、培训和企业文化建设", reason: "人文社科对人和组织的理解是HR的加分项" },
    ],
  },
  {
    keywords: ["法学", "法律"],
    roles: [
      { title: "企业法务", brief: "负责合同审核、合规和知识产权", reason: "法学专业最对口的企业方向" },
      { title: "律师助理 / 实习律师", brief: "协助律师处理案件和文书", reason: "律师职业的起步岗位" },
      { title: "合规专员", brief: "负责企业合规体系和风险防控", reason: "法学背景在合规领域有天然优势" },
    ],
  },
  {
    keywords: ["语言", "英语", "日语", "韩语", "翻译", "外语", "商务英语"],
    roles: [
      { title: "跨境电商运营", brief: "负责海外市场选品和店铺运营", reason: "语言能力是跨境电商的敲门砖" },
      { title: "本地化 / 翻译", brief: "负责软件、游戏、文档的本地化", reason: "语言专业最对口的翻译方向" },
      { title: "海外市场 / 国际商务", brief: "负责海外客户拓展和国际业务", reason: "语言+商务的组合方向" },
    ],
  },
  {
    keywords: ["教育", "师范", "学科教学"],
    roles: [
      { title: "教师 / 教研", brief: "中小学或培训机构教学", reason: "师范专业最对口" },
      { title: "教育产品 / 课程设计", brief: "设计在线课程和教育产品", reason: "教育学背景可迁移到教育科技" },
      { title: "企业培训师", brief: "负责企业内部培训体系", reason: "教学能力可迁移到企业培训" },
    ],
  },
  {
    keywords: ["新闻", "传播", "传媒", "广播电视", "播音", "广告"],
    roles: [
      { title: "新媒体运营 / 内容创作者", brief: "负责内容策划和全媒体运营", reason: "传媒专业的核心就业方向" },
      { title: "品牌公关", brief: "负责企业品牌传播和媒体关系", reason: "传播学背景直接适用" },
      { title: "短视频 / 直播运营", brief: "负责短视频内容和直播策划", reason: "传媒技能在短视频时代需求旺盛" },
    ],
  },
  {
    keywords: ["艺术", "美术", "设计", "视觉传达", "环境设计"],
    roles: [
      { title: "UI/UX 设计师", brief: "负责产品界面和用户体验设计", reason: "设计能力可迁移到数字产品" },
      { title: "品牌视觉设计", brief: "负责企业VI、海报、包装设计", reason: "视觉传达专业直接对口" },
      { title: "插画师 / 原画师", brief: "为出版、游戏、广告创作插画", reason: "美术功底是插画的基础" },
    ],
  },
  {
    keywords: ["数学", "统计", "应用数学", "信息与计算"],
    roles: [
      { title: "数据分析师", brief: "用数据驱动业务决策", reason: "数学统计是数据分析的根基" },
      { title: "算法工程师", brief: "负责机器学习模型研发", reason: "数学功底是算法的核心" },
      { title: "精算师 / 保险定价", brief: "用数学模型评估风险", reason: "统计背景直接对口" },
    ],
  },
  {
    keywords: ["物理", "应用物理", "理论物理"],
    roles: [
      { title: "算法工程师", brief: "负责机器学习和优化算法", reason: "物理学的数学建模能力可迁移" },
      { title: "半导体 / 芯片工程师", brief: "负责芯片设计和工艺", reason: "物理学对半导体的理解是核心" },
      { title: "数据分析师", brief: "用数据驱动决策", reason: "物理训练的分析能力可迁移" },
    ],
  },
  {
    keywords: ["化学", "材料", "高分子", "化工"],
    roles: [
      { title: "新材料研发工程师", brief: "负责新材料研发和性能测试", reason: "化学/材料专业最对口" },
      { title: "电池 / 新能源研发", brief: "负责锂电池等新能源材料开发", reason: "化学背景在新能源领域需求大" },
      { title: "质量工程师 (QA/QC)", brief: "负责产品质量检测和体系", reason: "化工背景在质量管控有优势" },
    ],
  },
  {
    keywords: ["生物", "生命科学", "生物工程", "生物技术"],
    roles: [
      { title: "生物医药研发", brief: "负责药物和诊断试剂研发", reason: "生物专业在医药领域需求旺盛" },
      { title: "生物信息分析师", brief: "用Python/R分析基因组数据", reason: "生物+数据分析的交叉方向" },
      { title: "临床试验协调员", brief: "负责临床试验项目管理", reason: "生物背景在CRO行业有需求" },
    ],
  },
  {
    keywords: ["机械", "机电", "自动化", "车辆工程", "动力工程"],
    roles: [
      { title: "机械设计工程师", brief: "负责产品结构设计和仿真", reason: "机械专业最对口" },
      { title: "自动化 / 机器人工程师", brief: "负责产线自动化和机器人调试", reason: "机电专业直接对口" },
      { title: "汽车工程师", brief: "负责汽车零部件设计和制造", reason: "车辆工程方向" },
    ],
  },
  {
    keywords: ["土木", "建筑", "城乡规划", "测绘"],
    roles: [
      { title: "结构 / 建筑设计师", brief: "负责建筑结构和方案设计", reason: "土木/建筑专业最对口" },
      { title: "BIM 工程师", brief: "负责建筑信息模型和数字化", reason: "建筑行业数字化转型方向" },
      { title: "工程管理 / 造价", brief: "负责项目管理和造价控制", reason: "土木背景在管理方向的需求" },
    ],
  },
  {
    keywords: ["电气", "电子信息", "通信", "自动化"],
    roles: [
      { title: "嵌入式开发工程师", brief: "负责嵌入式软硬件开发", reason: "电子信息专业直接对口" },
      { title: "通信工程师", brief: "负责通信网络设计和优化", reason: "通信专业最对口" },
      { title: "硬件工程师", brief: "负责电路设计和PCB", reason: "电子背景在硬件方向有优势" },
    ],
  },
  {
    keywords: ["计算机", "软件", "信息", "人工智能", "数据科学"],
    roles: [
      { title: "后端开发工程师", brief: "负责服务端开发", reason: "计算机专业最核心方向" },
      { title: "数据分析师", brief: "用数据驱动业务决策", reason: "数据科学方向" },
      { title: "AI / 算法工程师", brief: "负责机器学习模型研发", reason: "AI专业直接对口" },
    ],
  },
  {
    keywords: ["农林", "园艺", "农学", "植物", "风景园林"],
    roles: [
      { title: "园林 / 景观设计师", brief: "负责景观方案和植物配置", reason: "园林/园艺专业最对口" },
      { title: "农业技术 / 农艺师", brief: "负责作物栽培和技术指导", reason: "农学专业核心方向" },
      { title: "生态修复工程师", brief: "负责生态治理和修复", reason: "农林背景在生态领域有需求" },
    ],
  },
  {
    keywords: ["医学", "临床", "口腔", "中医", "护理", "药学", "公共卫生"],
    roles: [
      { title: "临床医师", brief: "负责临床诊疗", reason: "医学专业最对口" },
      { title: "医药研发 / 注册", brief: "负责药品研发和注册申报", reason: "药学/公共卫生方向" },
      { title: "医疗器械 / 临床研究", brief: "负责器械或临床研究管理", reason: "医学背景在器械和CRO有需求" },
    ],
  },
];

// 弱化修饰词：表示技能不精通，匹配权重需降低
const WEAKEN_WORDS = [
  "基础", "入门", "初级", "初步", "略懂", "懂一点", "会一点",
  "了解", "知道一点", "学过一点", "简单", "粗浅", "皮毛",
  "basic", "beginner", "familiar", "familiar with", "know basics",
];

/**
 * 将用户输入的技能文本拆分为关键词数组
 * 同时识别弱化修饰词（如"基础SQL"中的"基础"），返回被弱化的技能集合
 */
function parseKeywords(input: string): { keywords: string[]; weakened: Set<string> } {
  if (!input) return { keywords: [], weakened: new Set() };

  const keywords: string[] = [];
  const weakened = new Set<string>();

  // 先按标点和换行分割成语义单元
  const segments = input
    .split(/[,，、;；\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  for (const seg of segments) {
    // 再按空格拆成单词
    const words = seg.split(/\s+/).filter(Boolean);
    const validWords: string[] = [];

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w.length < 2) continue;
      validWords.push(w);
    }

    // 检测弱化词：检查每个词的前一个词是否是弱化词
    for (let i = 0; i < validWords.length; i++) {
      const w = validWords[i];
      let isWeak = false;

      // 检查当前词本身是否以弱化词开头（如"基础sql"、"入门python"）
      for (const ww of WEAKEN_WORDS) {
        const wwLower = ww.toLowerCase();
        if (w.startsWith(wwLower) && w.length > wwLower.length) {
          isWeak = true;
          // 去掉弱化词前缀，取后面的技能名
          const skillPart = w.slice(wwLower.length).trim();
          if (skillPart.length >= 2) {
            if (!keywords.includes(skillPart)) keywords.push(skillPart);
            weakened.add(skillPart);
          }
          break;
        }
        // 检查是否以弱化词结尾（如"excel基础"）
        if (w.endsWith(wwLower) && w.length > wwLower.length) {
          isWeak = true;
          const skillPart = w.slice(0, w.length - wwLower.length).trim();
          if (skillPart.length >= 2) {
            if (!keywords.includes(skillPart)) keywords.push(skillPart);
            weakened.add(skillPart);
          }
          break;
        }
      }

      if (isWeak) continue;

      // 检查前一个词是否是弱化词（如"会一点 excel"、"基础 python"）
      if (i > 0) {
        const prevWord = validWords[i - 1];
        if (WEAKEN_WORDS.some((ww) => ww.toLowerCase() === prevWord)) {
          isWeak = true;
        }
      }

      // 检查后一个词是否是弱化词（如"excel 基础"）
      if (!isWeak && i < validWords.length - 1) {
        const nextWord = validWords[i + 1];
        if (WEAKEN_WORDS.some((ww) => ww.toLowerCase() === nextWord)) {
          isWeak = true;
        }
      }

      if (!keywords.includes(w)) keywords.push(w);
      if (isWeak) weakened.add(w);
    }
  }

  return { keywords, weakened };
}

/**
 * 计算单个模板与用户输入的匹配分数
 */
function scoreTemplate(
  tpl: Template,
  skillKeywords: string[],
  interestKeywords: string[],
  weakenedSkills: Set<string>
): { score: number; matchedSkills: string[]; matchedInterests: string[]; reasons: string[]; weakMatched: string[] } {
  let score = 0;
  const matchedSkills: string[] = [];
  const matchedInterests: string[] = [];
  const reasons: string[] = [];
  const weakMatched: string[] = [];

  // match 字段匹配（权重 5，弱化技能权重 1.5）—— 优先匹配最长的关键词（更具体）
  for (const sk of skillKeywords) {
    let bestMatch: string | null = null;
    for (const m of tpl.match) {
      if (sk && (sk.includes(m) || m.includes(sk))) {
        if (!bestMatch || m.length > bestMatch.length) {
          bestMatch = m;
        }
      }
    }
    if (bestMatch) {
      const isWeak = weakenedSkills.has(sk);
      score += isWeak ? 1.5 : 5;
      if (!matchedSkills.includes(bestMatch)) matchedSkills.push(bestMatch);
      if (isWeak && !weakMatched.includes(bestMatch)) weakMatched.push(bestMatch);
    }
  }

  // keywords 字段匹配（权重 3，弱化技能权重 1）—— 同样找最长匹配
  for (const sk of skillKeywords) {
    let bestKw: string | null = null;
    for (const kw of tpl.keywords) {
      if (sk && (sk.includes(kw) || kw.includes(sk))) {
        if (!bestKw || kw.length > bestKw.length) {
          bestKw = kw;
        }
      }
    }
    if (bestKw && !matchedSkills.includes(bestKw)) {
      const isWeak = weakenedSkills.has(sk);
      score += isWeak ? 1 : 3;
      matchedSkills.push(bestKw);
      if (isWeak && !weakMatched.includes(bestKw)) weakMatched.push(bestKw);
    }
  }

  // 兴趣匹配（权重 2）
  for (const it of interestKeywords) {
    for (const itpl of tpl.interests) {
      if (it && (it.includes(itpl) || itpl.includes(it))) {
        score += 2;
        if (!matchedInterests.includes(itpl)) matchedInterests.push(itpl);
        break;
      }
    }
  }

  // 推断匹配理由
  if (matchedSkills.length > 0) {
    const strongSkills = matchedSkills.filter((s) => !weakMatched.includes(s));
    const weakSkills = matchedSkills.filter((s) => weakMatched.includes(s));
    let reasonStr = "技能匹配：";
    if (strongSkills.length > 0) reasonStr += strongSkills.slice(0, 2).join("、");
    if (weakSkills.length > 0) {
      if (strongSkills.length > 0) reasonStr += "（基础：";
      else reasonStr += "基础：";
      reasonStr += weakSkills.slice(0, 2).join("、") + ")";
    }
    reasons.push(reasonStr);
  }
  if (matchedInterests.length > 0) {
    reasons.push(`兴趣匹配：${matchedInterests.slice(0, 2).join("、")}`);
  }
  if (matchedSkills.length === 0 && matchedInterests.length === 0) {
    reasons.push("通用匹配（基于专业背景）");
  }

  return { score, matchedSkills, matchedInterests, reasons, weakMatched };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      major = "",
      stage = "",
      weeklyHours = "10",
      timeToJob = "medium",
      existingSkills = "",
      interests = "",
      topN = 3,
      extraInfo = "",
    } = body;

    // 时间提示文案（根据计划求职时间给出不同建议）
    const timeToJobHints: Record<string, string> = {
      "exploring": "目前处于探索阶段，可先了解各方向的基础能力要求",
      "urgent": "时间紧迫，建议优先突击核心技能、快速产出可展示的项目作品",
      "soon": "时间较紧，建议聚焦目标岗位的高频技能，配合项目实战加速准备",
      "medium": "时间适中，可系统补齐核心能力并积累 2-3 个项目经验",
      "long": "时间充裕，建议从基础到进阶系统学习，同时深耕 1-2 个细分领域",
      "deep": "长期规划，可追求扎实的基础与深度的专业积累，逐步建立竞争力",
    };

    // 至少需要专业或技能其中之一
    if (!major && !existingSkills && !interests) {
      return NextResponse.json(
        { error: "请至少填写专业背景、已有技能或兴趣中的一项" },
        { status: 400 }
      );
    }

    const { keywords: skillKeywords, weakened: weakenedSkills } = parseKeywords(`${major} ${existingSkills}`);
    const { keywords: interestKeywords } = parseKeywords(interests);

    // 解析补充信息中的关键词，以低权重参与匹配
    // 补充信息不是用户的核心技能声明，权重应远低于直接填写的技能
    if (extraInfo) {
      const { keywords: extraKws } = parseKeywords(extraInfo);
      for (const ek of extraKws) {
        if (ek.length >= 2 && !skillKeywords.includes(ek)) {
          skillKeywords.push(ek);
          // 补充信息中的关键词全部标记为弱化，避免泛化词（如"数据""分析"）主导匹配
          weakenedSkills.add(ek);
        }
      }
    }

    // 给所有模板打分
    const scored = TEMPLATES.map((tpl) => {
      const { score, matchedSkills, matchedInterests, reasons } = scoreTemplate(
        tpl,
        skillKeywords,
        interestKeywords,
        weakenedSkills
      );
      return { tpl, score, matchedSkills, matchedInterests, reasons };
    });

    // 按分数倒序；同分时，优先匹配词更长的模板（更具体的匹配）
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      // 同分时，计算匹配到的关键词总长度，更长的更具体
      const aLen = a.matchedSkills.reduce((s, k) => s + k.length, 0);
      const bLen = b.matchedSkills.reduce((s, k) => s + k.length, 0);
      return bLen - aLen;
    });

    // 取出 Top N
    const limit = Math.max(2, Math.min(5, Number(topN) || 3));

    // 只保留有匹配分的模板（score > 0），过滤掉完全不相关的
    const matched = scored.filter((s) => s.score > 0);

    // 当没有任何匹配时，根据专业大类推荐具体岗位方向
    if (matched.length === 0 && major) {
      const majorLower = major.toLowerCase();
      let careerRoles: { title: string; brief: string; reason: string }[] | null = null;
      for (const entry of MAJOR_CAREER_MAP) {
        if (entry.keywords.some((kw) => majorLower.includes(kw.toLowerCase()))) {
          careerRoles = entry.roles;
          break;
        }
      }
      // 没有命中映射表，使用通用推荐
      if (!careerRoles) {
        careerRoles = [
          { title: "运营专员", brief: "负责产品日常运营、用户增长和活动策划", reason: "运营是入门门槛低、适用面广的方向" },
          { title: "人力资源专员", brief: "负责招聘、培训、绩效等模块", reason: "HR对专业限制小，综合素质更重要" },
          { title: "销售 / 商务拓展", brief: "负责客户开发和业务拓展", reason: "销售岗位看重沟通能力而非专业" },
        ];
      }
      const roles: RecommendRole[] = careerRoles.slice(0, limit).map((r, idx) => {
        const result = genericFallback({ major, targetRole: r.title, weeklyHours });
        return {
          id: `major-${idx}`,
          title: r.title,
          brief: r.brief,
          pitch: r.reason,
          matchScore: 1,
          matchReasons: [r.reason],
          matchedSkills: [],
          matchedInterests: [],
          result,
        };
      });
      const timeHintFallback = timeToJobHints[timeToJob] || timeToJobHints["medium"];
      const summary = `基于"${major}"背景，为你推荐以下${roles.length}个具体岗位方向。${timeHintFallback}。`;
      return NextResponse.json({ summary, roles });
    }

    // 取匹配的模板，不足 limit 时用通用兜底补充
    const top = matched.slice(0, limit);

    // 累计所有匹配的技能和兴趣（用于生成总结）
    const allMatchedSkills = new Set<string>();
    const allMatchedInterests = new Set<string>();
    for (const item of top) {
      for (const s of item.matchedSkills) allMatchedSkills.add(s);
      for (const i of item.matchedInterests) allMatchedInterests.add(i);
    }

    // 组装返回结果
    const roles: RecommendRole[] = top.map(({ tpl, score, matchedSkills, matchedInterests, reasons }) => ({
      id: tpl.id,
      title: tpl.title,
      brief: tpl.brief,
      pitch: tpl.pitch,
      matchScore: score,
      matchReasons: reasons,
      matchedSkills,
      matchedInterests,
      result: tpl.build({ major: major || "未填写", weeklyHours }),
    }));

    // 如果匹配结果不足 limit，用专业大类对应的具体岗位补充
    while (roles.length < limit && major) {
      const majorLower = major.toLowerCase();
      let fillRoles: { title: string; brief: string; reason: string }[] | null = null;
      for (const entry of MAJOR_CAREER_MAP) {
        if (entry.keywords.some((kw) => majorLower.includes(kw.toLowerCase()))) {
          fillRoles = entry.roles;
          break;
        }
      }
      if (!fillRoles) {
        fillRoles = [
          { title: "运营专员", brief: "负责产品日常运营、用户增长和活动策划", reason: "运营是适用面广的方向" },
          { title: "人力资源专员", brief: "负责招聘、培训、绩效等模块", reason: "HR对专业限制小" },
          { title: "销售 / 商务拓展", brief: "负责客户开发和业务拓展", reason: "销售看重沟通能力而非专业" },
        ];
      }
      // 找一个还没用过的岗位
      const usedTitles = new Set(roles.map((r) => r.title));
      const candidate = fillRoles.find((r) => !usedTitles.has(r.title));
      if (!candidate) break;
      const result = genericFallback({ major, targetRole: candidate.title, weeklyHours });
      roles.push({
        id: `major-fill-${roles.length}`,
        title: candidate.title,
        brief: candidate.brief,
        pitch: candidate.reason,
        matchScore: 0,
        matchReasons: [candidate.reason],
        matchedSkills: [],
        matchedInterests: [],
        result,
      });
    }

    // 生成时间提示
    const timeHint = timeToJobHints[timeToJob] || timeToJobHints["medium"];

    // 生成总结
    const summaryParts: string[] = [];
    if (major) summaryParts.push(`基于"${major}"背景`);
    if (allMatchedSkills.size > 0) {
      summaryParts.push(`匹配到 ${allMatchedSkills.size} 项相关技能`);
    }
    if (allMatchedInterests.size > 0) {
      summaryParts.push(`${allMatchedInterests.size} 项兴趣方向`);
    }
    const summary = `${summaryParts.join("，")}，为你推荐以下 ${roles.length} 个适配岗位。${timeHint}：`;

    const response: RecommendResponse = { summary, roles };
    return NextResponse.json(response);
  } catch (err) {
    console.error("[recommend] error:", err);
    return NextResponse.json(
      { error: "推荐请求处理失败" },
      { status: 500 }
    );
  }
}
