import { GenerateResult, Skill } from "../types";

export type Template = {
  /** 目标岗位匹配关键词（用于直接生成模式） */
  match: string[];
  /** 技能匹配关键词（用于推荐模式） */
  keywords: string[];
  /** 兴趣匹配标签 */
  interests: string[];
  /** 工作偏好匹配标签 */
  preferences?: string[];
  /** 模板 ID（用于前端展示） */
  id: string;
  /** 岗位显示名 */
  title: string;
  /** 简短描述（用于推荐卡片） */
  brief: string;
  /** 一句话卖点（用于推荐卡片） */
  pitch: string;
  build: (input: { major: string; weeklyHours: string }) => GenerateResult;
};

function skillLevel(
  current: number,
  target = 4,
  category: Skill["category"] = "core",
  extra?: { standard?: string; projects?: string[]; resources?: string[] }
): Skill {
  return {
    name: "",
    category,
    currentLevel: current,
    targetLevel: target,
    gap: "",
    suggestion: "",
    standard: extra?.standard || "能独立完成该技能相关工作，产出达到可交付标准",
    projects: extra?.projects || [],
    resources: extra?.resources || [],
  };
}

// 根据"每周可投入学习时间"调整每个阶段建议周数
const PHASE_WEEKS: Record<string, number> = {
  "5": 4,
  "10": 3,
  "15": 2,
  "20": 2,
  "25": 1,
};

function phaseDuration(weeklyHours: string): number {
  return PHASE_WEEKS[weeklyHours] || 3;
}

// ============ 职业方向模板库 ============
// 注意：更具体的岗位要排在前面（避免被通用关键词抢先匹配）
export const TEMPLATES: Template[] = [
  // AI 工程师
  {
    id: "ai-engineer",
    title: "AI 工程师",
    brief: "从机器学习到 LLM 应用的完整技术栈",
    pitch: "适合喜欢编程、研究算法、动手做技术的人",
    match: ["ai 工程师", "ai工程师", "算法工程师", "机器学习工程师", "nlp 工程师", "大模型工程师", "nlp", "大模型"],
    keywords: ["python", "pytorch", "tensorflow", "深度学习", "机器学习", "算法", "ai", "llm", "gpt", "transformer", "rag", "embedding", "论文", "模型", "训练", "调参", "cuda", "numpy", "pandas"],
    interests: ["tech", "ai", "research", "build"],
    preferences: ["independent", "analytical"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向 AI 工程方向需要建立完整的机器学习→深度学习→LLM 应用的技术栈",
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能熟练使用 Python 完成数据清洗、分析和可视化，代码风格符合 PEP8",
              projects: [
                "用 Pandas 分析一个公开数据集（如 Titanic、Boston Housing），输出完整分析报告",
                "爬取一个网站数据（如豆瓣电影、招聘网站），做数据清洗和可视化",
              ],
              resources: ["Python 官方教程 docs.python.org", "《Python 数据科学手册》", "Kaggle Learn: Python"],
            }),
            name: "Python 与科学计算",
            gap: "AI 工程师的核心工具",
            suggestion: "熟练使用 NumPy/Pandas/Matplotlib",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "理解监督/非监督学习原理，能根据问题选择合适算法并解释结果",
              projects: [
                "用 sklearn 完成一个分类项目（如垃圾邮件检测、手写数字识别）",
                "做一个回归项目（如房价预测、销量预测），包含特征工程和模型调参",
                "实现一个聚类分析（如客户分群）并可视化结果",
              ],
              resources: ["吴恩达《机器学习》课程（Coursera）", "《统计学习方法》李航", "scikit-learn 官方文档"],
            }),
            name: "机器学习基础",
            gap: "理解模型原理是应用的前提",
            suggestion: "学习吴恩达 ML 课程，完成 3 个 sklearn 项目",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "理解 Transformer 架构，能微调开源模型或搭建 RAG 应用",
              projects: [
                "用 Hugging Face 微调一个分类模型（如情感分析）",
                "搭建一个基于文档的 RAG 问答系统",
                "用 LangChain 开发一个多轮对话应用",
              ],
              resources: ["《动手学深度学习》d2l.ai", "Hugging Face 教程", "LangChain 官方文档", "Andrej Karpathy YouTube: Intro to LLMs"],
            }),
            name: "深度学习与 LLM",
            gap: "Transformer/微调/RAG 是当前主流",
            suggestion: "动手训练一个小型 LLM，做 RAG 应用",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能选型、部署和优化向量数据库，处理百万级向量",
              projects: ["为 RAG 系统集成 Pinecone/Milvus/Chroma", "测试不同 Embedding 模型效果差异"],
              resources: ["Pinecone 官方教程", "Milvus 官方文档", "《向量数据库入门》"],
            }),
            name: "向量数据库",
            gap: "RAG 系统的关键组件",
            suggestion: "学习 Pinecone/Milvus/Chroma 用法",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "掌握 10+ 种提示词模式，能针对不同场景设计高效 Prompt",
              projects: ["总结 20+ 提示词模式并测试效果", "设计一个多 Agent 协作的提示词流程"],
              resources: ["OpenAI Prompt Engineering Guide", "Learn Prompting 教程", "《提示工程指南》"],
            }),
            name: "Prompt Engineering",
            gap: "直接影响 LLM 应用效果",
            suggestion: "总结 20+ 提示词模式",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能用 Docker + FastAPI 部署模型，实现基本监控和版本管理",
              projects: ["用 FastAPI 封装一个模型预测接口", "用 Docker 部署模型到云服务器"],
              resources: ["FastAPI 官方教程", "Docker 官方入门教程", "《机器学习工程实践》"],
            }),
            name: "MLOps 基础",
            gap: "模型部署和监控",
            suggestion: "学习 Docker + FastAPI 部署模型",
          },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：Python + ML 基础`, duration: `${w*2} 周`, goal: "建立机器学习基础", tasks: ["完成 Python 数据分析全套", "学习吴恩达 ML 课程", "完成 3 个 sklearn 实战项目"] },
          { phase: `第 ${w*2+1}-${w*4} 周：深度学习与 LLM`, duration: `${w*2} 周`, goal: "掌握深度学习和 LLM 应用", tasks: ["学习 Transformer 原理", "动手调用 OpenAI/DeepSeek API", "实现一个 RAG 系统"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目作品集`, duration: `${w} 周`, goal: "完成可展示的 AI 项目", tasks: ["设计并实现一个 AI 应用", "部署到云端并撰写技术博客", "准备面试"] },
        ],
      };
    },
  },
  // AI 产品经理
  {
    id: "ai-pm",
    title: "AI 产品经理",
    brief: "把 AI 技术变成用户愿意用的产品",
    pitch: "适合既懂技术又有用户视角的人",
    match: ["ai 产品经理", "ai产品经理", "ai pm"],
    keywords: ["产品", "prd", "需求", "用户调研", "原型", "axure", "figma", "python", "sql", "ai", "llm", "设计", "数据"],
    interests: ["product", "tech", "ai", "business"],
    preferences: ["teamwork", "creative", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const hasTech = /计算机|软件|编程|工程|信科|信息/.test(major);
      return {
        summary: `你从${major}转向 AI 产品经理，需要${hasTech ? "在产品思维和 AI 业务理解上" : "在产品方法论、技术理解、数据分析三方面"}重点补齐`,
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能独立拆解产品、撰写 PRD、完成从需求分析到上线的全流程",
              projects: [
                "拆解 5 个 AI 产品（如豆包、Kimi、ChatGPT），输出结构化分析文档",
                "撰写 3 份完整 PRD（用户故事、功能说明、数据指标）",
              ],
              resources: ["《俞军产品方法论》", "《启示录》", "《产品经理手册》", "即刻/小红书产品社区"],
            }),
            name: "产品思维",
            gap: "缺乏产品从 0 到 1 的完整经验",
            suggestion: "拆解 5 个 AI 产品 PRD，每周模仿撰写一份",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能输出结构化、可落地的 PRD 文档，格式规范、逻辑清晰",
              projects: ["建立个人 PRD 模板库", "为 AI 功能撰写完整 PRD 并请他人评审"],
              resources: ["PRD 模板（飞书文档/Notion）", "《用户体验要素》", "Axure/Figma 官方教程"],
            }),
            name: "PRD 撰写",
            gap: "未接触过标准化 PRD 文档",
            suggestion: "学习 PRD 模板，建立个人产品文档库",
          },
          {
            ...skillLevel(1, 3, "core", {
              standard: "理解 LLM 基本原理和能力边界，能与技术团队高效沟通",
              projects: [
                "调用 OpenAI/DeepSeek API 搭建 2-3 个 AI 小应用",
                "整理 AI 常见技术方案（RAG、Agent、微调）对比清单",
              ],
              resources: ["Andrej Karpathy: Intro to LLMs", "OpenAI Cookbook", "《大语言模型应用开发实战》"],
            }),
            name: "AI 技术理解",
            gap: "对 LLM 原理和应用边界理解不足",
            suggestion: "动手调用 LLM API，做 2-3 个 AI 小应用",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能定义产品指标、编写 SQL 查询、解读数据并驱动决策",
              projects: ["学习 SQL 基础（SELECT/JOIN/GROUP BY）", "为某产品定义北极星指标和关键指标体系"],
              resources: ["《SQL 必知必会》", "LeetCode SQL 题库", "《数据驱动运营》"],
            }),
            name: "数据分析",
            gap: "缺乏产品指标体系和数据驱动决策能力",
            suggestion: "学习 SQL 基础和常见产品指标定义",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能独立设计并执行用户访谈、问卷、可用性测试，输出调研报告",
              projects: ["完成 5-8 次真实用户访谈", "设计一份产品满意度问卷并分析结果"],
              resources: ["《用户体验要素》", "《设计心理学》", "dscout 用户研究方法"],
            }),
            name: "用户调研",
            gap: "缺乏系统化的调研方法论",
            suggestion: "做 5-8 次用户访谈，输出调研报告",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能用 Figma/Axure 绘制低保真和高保真原型，表达产品想法",
              projects: ["用 Figma 临摹 3 个优秀产品核心流程", "为一个 AI 功能绘制完整原型"],
              resources: ["Figma 官方教程", "《点石成金》", "dribbble 设计参考"],
            }),
            name: "原型设计",
            gap: "低保真/高保真原型经验不足",
            suggestion: "用 Figma 临摹 3 个优秀产品的核心流程",
          },
          {
            ...skillLevel(2, 2, "bonus", {
              standard: hasTech ? "能用业务语言描述技术方案，促进技术与业务对齐" : "能读懂简单代码，与技术团队基础沟通",
              projects: hasTech ? ["练习用 3 种方式描述同一技术方案"] : ["学习 Python 基础，跑通 3 个脚本"],
              resources: hasTech ? ["《技术与商业》", "产品经理技术沟通课"] : ["Python 官方教程", "《编程小白的第一本 Python 书》"],
            }),
            name: hasTech ? "技术沟通" : "编程基础",
            gap: hasTech ? "技术沟通技巧有待提升" : "补基础编程概念便于与技术团队协作",
            suggestion: hasTech ? "练习用业务语言描述技术方案" : "学习 Python 基础，能跑通简单脚本",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：产品思维入门`, duration: `${w} 周`, goal: "理解 AI 产品经理的核心职责和日常工作", tasks: ["阅读《俞军产品方法论》第 1-3 章", "拆解一个 AI 产品的 PRD（豆包/Kimi）", `写一份简易 PRD：基于你 ${major} 背景的 AI 创意`] },
          { phase: `第 ${w+1}-${w*2} 周：AI 技术基础`, duration: `${w} 周`, goal: "掌握 LLM 核心概念，能与技术团队对话", tasks: ["学习 Token / Prompt / Fine-tuning 原理", "调用 LLM API 搭建一个简单 AI 应用", "整理 AI 产品常见技术方案清单"] },
          { phase: `第 ${w*2+1}-${w*3} 周：数据与调研`, duration: `${w} 周`, goal: "能独立完成用户调研和数据驱动决策", tasks: ["学习 SQL 基础（SELECT/JOIN/GROUP BY）", "设计并执行 5-8 次用户访谈", "用 Excel 输出调研数据分析报告"] },
          { phase: `第 ${w*3+1}-${w*5} 周：项目实战`, duration: `${w*2} 周`, goal: "完成一个完整 AI 产品项目，积累作品集", tasks: ["从 0 到 1 设计一个 AI 产品方案", "用原型工具 + 简单代码实现 MVP", "整理项目文档，准备面试讲述"] },
        ],
      };
    },
  },
  // 数据分析师
  {
    id: "data-analyst",
    title: "数据分析师",
    brief: "用数据驱动业务决策",
    pitch: "适合喜欢数字、挖掘规律、发现 insight 的人",
    match: ["数据分析师", "数据分析", "商业分析", "bi 分析师", "bi"],
    keywords: ["sql", "python", "excel", "数据", "统计", "分析", "表格", "可视化", "tableau", "powerbi", "echarts", "报表", "指标", "ab测试"],
    interests: ["data", "analysis", "tech", "business"],
    preferences: ["analytical", "independent"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向数据分析方向需要重点补齐 SQL、Python、统计学和业务理解四个核心模块",
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能独立完成多表关联查询、子查询、窗口函数，能处理百万级数据",
              projects: [
                "在 LeetCode 完成 SQL 50 题高频题库，覆盖 JOIN/窗口函数/子查询",
                "用 SQL 分析一个公开数据集（如电商订单、用户行为日志），输出分析报告",
                "设计并实现一个业务报表的 SQL 查询逻辑（如月度销售汇总、用户留存分析）",
              ],
              resources: [
                "LeetCode SQL 50 题：leetcode.cn/problemset/",
                "《SQL 必知必会》Ben Forta",
                "极客时间《SQL 从入门到精通》",
                "Coursera: Databases and SQL for Data Science",
              ],
            }),
            name: "SQL 查询",
            gap: "SQL 是数据分析的根基，需要系统学习",
            suggestion: "每天 2-3 道 SQL 练习题，1 个月完成 100 题",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能用 Pandas 完成数据清洗、转换、聚合，代码风格规范，效率优化到位",
              projects: [
                "用 Pandas 分析 Kaggle 数据集（如 Titanic、Boston Housing），完成完整数据清洗和分析流程",
                "处理一个真实业务数据集（如销售数据），完成缺失值处理、异常值检测、特征工程",
                "用 NumPy 实现一个数据模拟或统计计算（如蒙特卡洛模拟）",
              ],
              resources: [
                "Kaggle Learn: Pandas 课程",
                "《Python 数据分析》Wes McKinney",
                "极客时间《Python 数据分析实战》",
                "Pandas 官方文档 pandas.pydata.org",
              ],
            }),
            name: "Python 数据处理",
            gap: "Pandas / NumPy 是处理数据的高效工具",
            suggestion: "学习 Pandas 完成 3 个真实数据集分析项目",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能根据数据特点选择合适图表类型，用 Tableau/Power BI 或 Matplotlib/Seaborn 输出专业可视化报告",
              projects: [
                "用 Matplotlib + Seaborn 完成 5 个完整可视化（柱状图、折线图、热力图、散点图、箱线图）",
                "用 Tableau/Power BI 连接真实数据源，制作交互式仪表盘",
                "为某业务数据设计一套可视化方案，包含指标定义、图表选型、配色规范",
              ],
              resources: [
                "《用数据讲故事》Cole Nussbaumer Knaflic",
                "Tableau 官方培训 tableau.com/learn",
                "Seaborn 官方教程 seaborn.pydata.org",
                "极客时间《数据可视化实战》",
              ],
            }),
            name: "数据可视化",
            gap: "缺乏图表选型和可视化表达经验",
            suggestion: "用 Matplotlib + Seaborn 做 5 个完整可视化项目",
          },
          {
            ...skillLevel(2, 3, "auxiliary", {
              standard: "掌握描述统计、概率分布、假设检验、AB 测试原理，能解读 p 值和置信区间",
              projects: [
                "用 Python 实现描述统计（均值、中位数、方差、分位数）",
                "完成一个 AB 测试分析项目，包含样本量计算、显著性检验、效应量估计",
                "分析一个数据集的分布特征，拟合概率分布并检验",
              ],
              resources: [
                "《赤裸统计学》Charles Wheelan",
                "《商务与经济统计》Anderson",
                "Khan Academy 统计学课程",
                "Coursera: Basic Statistics",
              ],
            }),
            name: "统计学基础",
            gap: "概率论和假设检验是数据洞察的基础",
            suggestion: "学习描述统计、概率分布、AB 测试原理",
          },
          {
            ...skillLevel(2, 3, "auxiliary", {
              standard: "能理解业务逻辑、定义关键指标、提出数据驱动建议",
              projects: [
                "阅读并拆解 5 份行业分析报告（如艾瑞咨询、QuestMobile）",
                "为某产品定义北极星指标和关键指标体系",
                "完成一份业务分析报告（如用户增长分析、销售趋势分析）",
              ],
              resources: [
                "《精益数据分析》Alistair Croll",
                "人人都是产品经理社区",
                "艾瑞咨询、QuestMobile 行业报告",
                "《数据驱动运营》",
              ],
            }),
            name: "业务理解",
            gap: "不懂业务就分析不出有价值结论",
            suggestion: "阅读 10 份行业分析报告，建立业务 sense",
          },
          {
            ...skillLevel(3, 4, "auxiliary", {
              standard: "熟练使用数据透视表、Power Query、常用函数（VLOOKUP/SUMIFS/IFERROR）",
              projects: [
                "用 Excel 数据透视表完成一个销售数据多维分析",
                "用 Power Query 实现数据自动化清洗流程",
                "用 Excel 函数完成一个复杂计算任务（如多条件汇总、动态图表）",
              ],
              resources: [
                "Excel 官方培训 support.microsoft.com",
                "《Excel 数据透视表应用大全》",
                "B站 Excel 教程（王佩丰 Excel 教程）",
                "极客时间《Excel 进阶课》",
              ],
            }),
            name: "Excel 进阶",
            gap: "已有基础但需深化",
            suggestion: "学习数据透视表、Power Query、常用函数",
          },
          {
            ...skillLevel(1, 2, "bonus", {
              standard: "了解 sklearn 基础，能完成简单分类/回归任务",
              projects: [
                "用 sklearn 完成一个分类任务（如客户流失预测）",
                "用 sklearn 完成一个回归任务（如销量预测）",
              ],
              resources: [
                "scikit-learn 官方教程",
                "《机器学习实战》Peter Harrington",
                "Kaggle Learn: Machine Learning",
              ],
            }),
            name: "机器学习入门",
            gap: "加分项，了解即可",
            suggestion: "学习 sklearn 做简单预测模型",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：SQL 基础`, duration: `${w} 周`, goal: "熟练掌握 SQL 核心查询", tasks: ["学习 SELECT/JOIN/GROUP BY", "每天 2-3 道练习题", "用 SQL 分析一个公开数据集"] },
          { phase: `第 ${w+1}-${w*3} 周：Python 数据分析`, duration: `${w*2} 周`, goal: "能独立完成数据清洗和分析", tasks: ["学习 Pandas 数据处理", "学习 Matplotlib/Seaborn 可视化", "完成 2 个完整分析项目"] },
          { phase: `第 ${w*3+1}-${w*4} 周：统计学与业务`, duration: `${w} 周`, goal: "建立统计思维和业务理解", tasks: ["学习描述统计和假设检验", "阅读 5 份行业分析报告", "完成一份业务分析报告"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实战`, duration: `${w} 周`, goal: "积累作品集", tasks: ["选择真实数据集完成端到端分析", "输出可视化分析报告", "准备面试作品讲解"] },
        ],
      };
    },
  },
  // 通用产品经理
  {
    id: "pm",
    title: "产品经理",
    brief: "把用户需求变成可落地的产品方案",
    pitch: "适合既懂用户又会协调资源的人",
    match: ["产品经理", "pm"],
    keywords: ["产品", "prd", "需求", "用户调研", "原型", "axure", "figma", "设计", "数据", "sql", "运营"],
    interests: ["product", "business", "creative"],
    preferences: ["teamwork", "leading", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: `你从${major}转向产品经理方向，需要建立产品方法论、项目推进和数据分析三大能力`,
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能独立拆解产品、定义需求、推动从 0 到 1 的产品落地",
              projects: [
                "拆解 5 个产品的核心流程和商业模式，输出分析文档",
                "为一个真实痛点设计完整产品方案，包含需求分析和功能规划",
              ],
              resources: ["《俞军产品方法论》", "《启示录》Marty Cagan", "人人都是产品经理社区", "即刻产品圈"],
            }),
            name: "产品思维",
            gap: "缺乏产品从 0 到 1 的完整经验",
            suggestion: "拆解 10 个产品的核心流程",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能输出结构化、可落地的 PRD 文档，格式规范、逻辑清晰",
              projects: [
                "撰写 3 份完整 PRD（包含用户故事、功能说明、流程图、数据指标）",
                "建立个人 PRD 模板库，覆盖功能型、活动型、优化型等场景",
              ],
              resources: ["《产品经理手册》", "飞书/Notion PRD 模板", "《用户体验要素》Jesse James Garrett"],
            }),
            name: "PRD 撰写",
            gap: "未接触过标准化 PRD 文档",
            suggestion: "学习 PRD 模板，每周写一份",
          },
          {
            ...skillLevel(1, 3, "core", {
              standard: "能用 Figma/Axure 绘制低保真和高保真原型，清晰表达产品想法",
              projects: [
                "用 Figma 临摹 3 个优秀产品的核心流程",
                "为一个新产品功能绘制完整原型，包含状态切换和交互细节",
              ],
              resources: ["Figma 官方教程 figma.com/resources", "《点石成金》Steve Krug", "Dribbble 设计参考"],
            }),
            name: "原型设计",
            gap: "低保真/高保真原型经验不足",
            suggestion: "用 Figma/Axure 临摹 3 个产品核心流程",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能定义产品指标、编写 SQL 查询、解读数据并驱动产品决策",
              projects: [
                "为某产品定义北极星指标和关键指标体系",
                "用 SQL + Excel 完成一次活动复盘报告，包含漏斗分析和转化率",
              ],
              resources: ["《SQL 必知必会》Ben Forta", "《精益数据分析》Alistair Croll", "LeetCode SQL 题库"],
            }),
            name: "数据分析",
            gap: "用数据驱动产品决策",
            suggestion: "学习 SQL + 常用产品指标",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能独立设计并执行用户访谈、问卷、可用性测试，输出调研报告",
              projects: [
                "完成 5-8 次真实用户访谈，输出访谈记录和洞察总结",
                "设计一份用户满意度问卷，收集数据并分析结果",
              ],
              resources: ["《用户体验要素》", "《设计心理学》唐纳德·诺曼", "dscout 用户研究方法指南"],
            }),
            name: "用户调研",
            gap: "设计要基于用户洞察",
            suggestion: "做 5-8 次用户访谈",
          },
          {
            ...skillLevel(2, 2, "bonus", {
              standard: "理解敏捷开发流程，能推动跨职能团队按时交付",
              projects: [
                "作为 PM 主导 1 个完整迭代周期，从需求评审到上线",
                "学习并实践 Scrum/Kanban 流程，整理项目复盘",
              ],
              resources: ["《Scrum 精髓》Kenneth Rubin", "Atlassian 敏捷教程", "《精益创业》Eric Ries"],
            }),
            name: "项目管理",
            gap: "推动事情的能力",
            suggestion: "学习敏捷开发流程",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：产品思维入门`, duration: `${w} 周`, goal: "理解 PM 的核心职责", tasks: ["阅读《俞军产品方法论》", "拆解 3 个产品的 PRD", "写一份简易 PRD"] },
          { phase: `第 ${w+1}-${w*2} 周：原型与设计`, duration: `${w} 周`, goal: "掌握原型工具", tasks: ["学习 Figma 基础", "临摹 5 个高质量界面", "输出自己的设计稿"] },
          { phase: `第 ${w*2+1}-${w*4} 周：项目实战`, duration: `${w*2} 周`, goal: "完成 1 个完整产品项目", tasks: ["从 0 到 1 设计一个产品", "与开发协作完成 MVP", "整理项目作品集"] },
        ],
      };
    },
  },
  // 软件开发
  {
    id: "developer",
    title: "软件开发工程师",
    brief: "用代码构建数字世界",
    pitch: "适合喜欢动手做东西、解决技术问题的人",
    match: ["后端", "前端", "全栈", "软件工程师", "开发工程师", "程序员", "工程师"],
    keywords: ["编程", "代码", "python", "java", "javascript", "typescript", "go", "c++", "react", "vue", "前端", "后端", "开发", "网站", "app", "小程序", "node"],
    interests: ["tech", "build"],
    preferences: ["independent", "analytical", "build"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isBackend = /后端|服务端|java|python|go|node/.test(major);
      const coreSkill = isBackend ? "后端架构设计" : "前端工程化";
      return {
        summary: `你从${major}转向软件开发方向，需要补齐编程基础、工程实践和${isBackend ? "系统设计" : "交互实现"}三大能力`,
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "熟练掌握一门主流语言的核心语法和常用标准库，能独立完成中小型程序",
              projects: [
                "用所选语言实现 3 个命令行小工具（如待办、文件处理、爬虫）",
                "完成一门语言的官方入门教程并整理知识图谱",
              ],
              resources: ["Python 官方教程 docs.python.org", "MDN Web Docs（JavaScript）", "《Go 程序设计语言》", "极客时间编程语言专栏"],
            }),
            name: "编程语言基础",
            gap: "需要熟练掌握一门主流语言",
            suggestion: "选择 Python/JavaScript/Go 之一，深入学习语法和常用库",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "掌握常见数据结构与算法，能分析时空复杂度并解决中等难度问题",
              projects: [
                "LeetCode 完成 100 道题（按数组/链表/树/图分类）",
                "实现 5 种排序算法和 3 种查找算法，并对比性能",
              ],
              resources: ["LeetCode 题库 leetcode.cn", "《算法导论》Cormen", "代码随想录 codercarpobber.com", "NeetCode 教程"],
            }),
            name: "数据结构与算法",
            gap: "面试必考，工作也常用",
            suggestion: "用 LeetCode 100 题入门，掌握常见模式",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: isBackend
                ? "能独立设计 API 接口、数据库 schema 和服务端架构，完成端到端项目"
                : "能独立完成组件化开发、状态管理和性能优化，交付高质量前端项目",
              projects: isBackend
                ? ["用 FastAPI/Express 实现一个 RESTful API 服务，包含鉴权和数据库", "设计并实现一个微服务架构的小型系统"]
                : ["用 React/Vue 完成一个完整的 SPA 应用", "实现一个组件库并发布到 npm"],
              resources: isBackend
                ? ["《设计数据密集型应用》Martin Kleppmann", "FastAPI/Express 官方文档", "极客时间《后端技术架构》"]
                : ["React/Vue 官方文档", "《前端架构：从入门到微前端》", "MDN Web Docs"],
            }),
            name: coreSkill,
            gap: `${isBackend ? "API 设计、数据库、中间件" : "组件化、状态管理、性能优化"}`,
            suggestion: `动手做 ${isBackend ? "3 个" : "5 个"}完整 ${isBackend ? "服务端" : "前端"}项目`,
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "熟练使用 Git 进行版本管理，理解分支策略和团队协作流程",
              projects: [
                "在 GitHub 上提交 5+ 个 PR 到开源项目",
                "搭建一个多人协作项目，实践 Git Flow 工作流",
              ],
              resources: ["Pro Git 中文版 git-scm.com/book/zh", "GitHub 官方教程", "极客时间《Git 实战》"],
            }),
            name: "Git 与工程协作",
            gap: "实际工作必备",
            suggestion: "学习 Git Flow，提交 50+ 个 PR 到开源项目",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "理解关系型数据库原理，能设计规范化的表结构并编写常用 SQL",
              projects: [
                "为一个业务场景设计完整的数据库 schema（含索引和外键）",
                "在 LeetCode 完成 20 道 SQL 题，覆盖 JOIN/子查询/聚合",
              ],
              resources: ["《SQL 必知必会》Ben Forta", "MySQL 官方文档", "极客时间《MySQL 实战 45 讲》"],
            }),
            name: "数据库与 SQL",
            gap: "几乎所有系统都涉及",
            suggestion: "学习关系型数据库原理，完成 10 道 SQL 练习",
          },
          {
            ...skillLevel(2, 2, "bonus", {
              standard: "能调用 LLM API 完成 AI 增强功能，理解 Prompt 工程基础",
              projects: [
                "用 OpenAI/DeepSeek API 做一个智能问答或文档总结小应用",
                "为现有项目集成一个 AI 辅助功能（如智能搜索、内容生成）",
              ],
              resources: ["OpenAI API 文档", "LangChain 官方教程", "《大语言模型应用开发实战》"],
            }),
            name: "AI 应用开发",
            gap: "AI 时代加分项",
            suggestion: "调用 LLM API 做一个 AI 增强的小应用",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：编程语言入门`, duration: `${w} 周`, goal: "掌握一门主流语言的语法和核心特性", tasks: ["完成语言官方入门教程", "每天写 50 行代码", "用所学语言实现 3 个小工具"] },
          { phase: `第 ${w+1}-${w*2} 周：数据结构与算法`, duration: `${w} 周`, goal: "建立算法思维", tasks: ["学习数组/链表/树/图等基础结构", "LeetCode 100 题（按类型刷）", "总结常见算法模板"] },
          { phase: `第 ${w*2+1}-${w*4} 周：项目实战`, duration: `${w*2} 周`, goal: `完成 ${isBackend ? "2 个" : "3 个"}端到端 ${isBackend ? "服务端" : "前端"}项目`, tasks: ["设计数据库 schema 和 API 接口", "实现核心功能", "部署到云服务器并配置 CI/CD"] },
          { phase: `第 ${w*4+1}-${w*5} 周：求职准备`, duration: `${w} 周`, goal: "具备面试能力", tasks: ["整理作品集和 GitHub", "模拟面试：算法 + 系统设计", "投递简历"] },
        ],
      };
    },
  },
  // UI/UX 设计师
  {
    id: "designer",
    title: "UI/UX 设计师",
    brief: "让产品既好看又好用",
    pitch: "适合有审美、喜欢观察用户、注重细节的人",
    match: ["ui", "ux", "设计师", "设计", "交互"],
    keywords: ["设计", "figma", "ps", "sketch", "xd", "原型", "ux", "ui", "视觉", "交互", "美学", "创意", "插画", "动效", "品牌"],
    interests: ["design", "creative", "product"],
    preferences: ["creative", "teamwork"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向 UI/UX 设计需要建立设计思维、工具技能和作品集三大支柱",
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能熟练使用 Figma 完成组件库、响应式布局、原型交互，掌握 Auto Layout 和 Variants",
              projects: [
                "用 Figma 临摹 10 个优秀 APP 界面（如微信、抖音、小红书），输出完整设计稿",
                "建立个人组件库，包含按钮、输入框、卡片等常用组件",
                "为一个产品功能设计完整交互原型，包含状态切换和微交互",
              ],
              resources: [
                "Figma 官方教程 figma.com/resources",
                "极客时间《Figma 从入门到精通》",
                "B站 Figma 中文教程",
                "Dribbble 设计参考 dribbble.com",
              ],
            }),
            name: "Figma 工具",
            gap: "行业标准工具",
            suggestion: "用 Figma 临摹 10 个优秀 APP 界面",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "掌握 10+ 种交互设计原则，能设计符合用户认知的产品流程",
              projects: [
                "阅读《设计心理学》《简约至上》，输出读书笔记和设计原则总结",
                "拆解 5 个产品的交互流程（如注册流程、购物流程），分析优缺点",
                "为一个产品设计交互方案，包含用户流程图和状态机图",
              ],
              resources: [
                "《设计心理学》唐纳德·诺曼",
                "《简约至上》Giles Colborne",
                "《About Face 4：交互设计精髓》Alan Cooper",
                "Coursera: Interaction Design Specialization",
              ],
            }),
            name: "交互设计原则",
            gap: "设计感来源于系统化原则",
            suggestion: "阅读《设计心理学》《简约至上》",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能独立完成用户访谈、问卷设计、可用性测试，输出用户研究报告",
              projects: [
                "完成 5 次真实用户访谈，输出访谈记录和洞察总结",
                "设计一份用户满意度问卷，收集数据并分析结果",
                "对一个产品功能进行可用性测试，输出测试报告和改进建议",
              ],
              resources: [
                "《用户体验与可用性测试》",
                "《设计调研：综合研究方法》",
                "dscout 用户研究方法指南",
                "IDEO 设计思维方法论",
              ],
            }),
            name: "用户研究方法",
            gap: "设计要基于用户洞察",
            suggestion: "完成 3 次用户访谈 + 1 次可用性测试",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能设计清晰的信息架构和导航结构，输出站点地图和页面层级图",
              projects: [
                "拆解 5 个产品的导航结构和页面层级",
                "为一个电商/内容产品设计完整的信息架构",
                "设计一个产品的用户旅程地图，识别关键触点",
              ],
              resources: [
                "《信息架构：超越 Web 设计》",
                "《用户体验要素》Jesse James Garrett",
                "Nielsen Norman Group 信息架构文章",
              ],
            }),
            name: "信息架构",
            gap: "复杂产品的骨架",
            suggestion: "拆解 5 个产品的导航和页面层级",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能用 Framer/Principle 制作基础交互动效，理解动效设计原则",
              projects: [
                "学习 Framer Motion 或 Principle，制作 3 个界面过渡动效",
                "为一个产品功能设计微交互（如按钮点击反馈、加载动画）",
                "总结动效设计原则和最佳实践",
              ],
              resources: [
                "Framer 官方教程 framer.com",
                "Principle 动效设计教程",
                "《微交互：细节设计成就完美产品》",
                "Dribbble 动效参考",
              ],
            }),
            name: "动效设计",
            gap: "锦上添花但很加分",
            suggestion: "学习 Framer/AE 基础动效",
          },
          {
            ...skillLevel(1, 2, "bonus", {
              standard: "能写出简单静态页面，理解盒模型和 Flexbox 布局",
              projects: [
                "用 HTML/CSS 实现 2-3 个设计稿",
                "理解 CSS Flexbox 和 Grid 布局",
              ],
              resources: [
                "MDN Web Docs HTML/CSS 教程",
                "CSS-Tricks css-tricks.com",
                "《CSS 揭秘》Lea Verou",
              ],
            }),
            name: "HTML/CSS 基础",
            gap: "和前端沟通更顺畅",
            suggestion: "能写出简单静态页面",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：Figma 工具入门`, duration: `${w} 周`, goal: "熟练使用 Figma", tasks: ["完成 Figma 官方教程", "临摹 5 个高质量界面", "输出自己的设计组件库"] },
          { phase: `第 ${w+1}-${w*2} 周：交互设计基础`, duration: `${w} 周`, goal: "理解交互设计原则", tasks: ["阅读 2 本设计经典书籍", "拆解 5 个 APP 的核心流程", "写 3 篇设计分析文章"] },
          { phase: `第 ${w*2+1}-${w*4} 周：项目实战`, duration: `${w*2} 周`, goal: "完成 2 个完整设计项目", tasks: ["选择一个真实场景做调研", "输出低保真 → 高保真原型", "整理作品集"] },
        ],
      };
    },
  },
  // 运营 / 营销
  {
    id: "marketing",
    title: "运营 / 营销",
    brief: "用内容和数据把产品推给更多人",
    pitch: "适合爱表达、关注用户、喜欢创造爆款的人",
    match: ["运营", "营销", "市场", "增长", "用户增长", "内容运营"],
    keywords: ["运营", "营销", "文案", "写作", "内容", "增长", "社群", "活动", "短视频", "直播", "小红书", "微博", "抖音", "公众号", "私域", "seo", "sem", "投放"],
    interests: ["business", "marketing", "content", "creative"],
    preferences: ["creative", "teamwork"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向运营/营销方向需要建立内容能力、数据驱动思维和增长方法论",
        skills: [
          {
            ...skillLevel(1, 4, "core", {
              standard: "能独立完成选题、撰写、排版、发布，产出符合平台调性的高质量内容",
              projects: [
                "在 1 个平台（小红书/公众号/知乎）持续输出 20 篇内容，建立选题库",
                "为某品牌策划一周内容矩阵，包含图文、视频脚本、互动话题",
              ],
              resources: ["《运营之光》黄有璨", "《爆款文案》关健明", "新榜/蝉妈妈数据平台", "小红书/公众号创作者学院"],
            }),
            name: "内容策划",
            gap: "运营的核心产出",
            suggestion: "每周写 2 篇高质量内容，建立选题库",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "能定义关键运营指标、用 SQL/Excel 处理数据并输出复盘报告",
              projects: [
                "用 Excel + SQL 完成 1 次活动复盘，包含漏斗、转化率、ROI 分析",
                "为某产品搭建关键指标看板，跟踪 DAU、留存、转化等核心数据",
              ],
              resources: ["《SQL 必知必会》Ben Forta", "《数据驱动运营》", "极客时间《数据分析实战》", "Google Analytics 学院"],
            }),
            name: "数据分析",
            gap: "用数据驱动决策",
            suggestion: "学习 SQL + Excel 基础，能独立做活动复盘",
          },
          {
            ...skillLevel(1, 4, "core", {
              standard: "理解 AARRR 漏斗，能设计增长方案并推动执行",
              projects: [
                "拆解 3 个经典增长案例（如拼多多、瑞幸、得到），输出分析报告",
                "为一个产品/账号设计完整增长方案，包含渠道、激励、裂变机制",
              ],
              resources: ["《增长黑客》Sean Ellis", "《引爆点》Malcolm Gladwell", "GrowingIO 增长博客", " growthbox.net 增长案例库"],
            }),
            name: "用户增长",
            gap: "AARRR 漏斗是必修课",
            suggestion: "拆解 3 个增长案例，输出自己的增长方案",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能搭建并运营一个有活跃度的社群，掌握社群SOP和转化方法",
              projects: [
                "从 0 搭建并运营一个 100+ 人社群，持续 1 个月并产出复盘",
                "设计一套社群 SOP，包含入群引导、日常互动、活动促活、转化路径",
              ],
              resources: ["《私域流量池》廖伟", "《社群营销实战手册》", "见实/有赞社群运营案例"],
            }),
            name: "社群运营",
            gap: "私域流量是核心阵地",
            suggestion: "运营 1 个 100+ 人社群 1 个月",
          },
          {
            ...skillLevel(1, 3, "auxiliary", {
              standard: "能独立策划并执行一场完整的线上线下活动，覆盖方案、执行、复盘",
              projects: [
                "策划并执行 1 场线上活动（如打卡、抽奖、裂变），输出完整方案和复盘",
                "为某品牌设计一场节日营销活动，包含预算、物料、传播路径",
              ],
              resources: ["《活动运营实战手册》", "数英网/广告门案例库", "《营销管理》菲利普·科特勒"],
            }),
            name: "活动策划",
            gap: "拉新促活常用手段",
            suggestion: "策划并执行 1 个完整活动",
          },
          {
            ...skillLevel(1, 2, "bonus", {
              standard: "能独立完成短视频策划、拍摄、剪辑和发布，理解平台推荐机制",
              projects: [
                "在抖音/视频号发布 10 条短视频，跟踪数据并迭代优化",
                "为某品牌策划 1 场直播带货，包含选品、脚本、话术",
              ],
              resources: ["剪映/CapCut 官方教程", "巨量算数/蝉妈妈数据平台", "《短视频运营实战》"],
            }),
            name: "短视频/直播",
            gap: "当前流量入口",
            suggestion: "学习剪辑工具，发布 5 条短视频",
          },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：运营基础认知`, duration: `${w} 周`, goal: "建立运营整体框架", tasks: ["阅读《运营之光》", "拆解 5 个品牌的运营策略", "建立自己的运营知识库"] },
          { phase: `第 ${w+1}-${w*2} 周：内容能力`, duration: `${w} 周`, goal: "产出高质量内容", tasks: ["确定 1 个内容方向", "每周输出 2-3 篇内容", "分析数据迭代优化"] },
          { phase: `第 ${w*2+1}-${w*3} 周：数据与增长`, duration: `${w} 周`, goal: "用数据驱动运营", tasks: ["学习 SQL 基础", "做 1 次完整活动复盘报告", "学习 AARRR 漏斗并设计增长方案"] },
          { phase: `第 ${w*3+1}-${w*5} 周：项目实战`, duration: `${w*2} 周`, goal: "运营 1 个真实项目", tasks: ["选择 1 个产品/账号做运营", "从 0 做到 1000+ 用户/粉丝", "整理成案例"] },
        ],
      };
    },
  },
  // 律师 / 法务
  {
    id: "lawyer",
    title: "律师 / 法务",
    brief: "用法律专业为客户解决纠纷与风险",
    pitch: "适合逻辑强、喜欢辩论、关注公平正义的人",
    match: ["律师", "法务", "法律", "法学"],
    keywords: ["法律", "法学", "合同", "诉讼", "案例", "辩论", "法条", "合规", "公司法", "民法", "刑法", "知识产权", "仲裁", "谈判"],
    interests: ["legal", "logic", "communication"],
    preferences: ["analytical", "leading"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isLawMajor = /法|法律|法学/.test(major);
      return {
        summary: isLawMajor
          ? "你已具备法学基础，需要在专业方向选择、实务技能和职业资格上继续精进"
          : `你从${major}转向法律方向，需要系统补齐法律专业知识、实务技能和职业资格`,
        skills: [
          { ...skillLevel(isLawMajor ? 3 : 1, 4, "core", {
            standard: "能系统掌握某一专业方向的核心法律体系，准确理解和适用法条",
            projects: [
              "选定一个专业方向（民商/刑事/知产）整理法律知识图谱并输出学习笔记",
              "针对 3-5 个典型案例做完整法律分析报告",
              "参加 1 次模拟法庭或法律辩论",
            ],
            resources: ["《民法学》王利明", "北大法宝 pkulaw.com", "中国裁判文书网 wenshu.court.gov.cn", "中国大学 MOOC 法学课程"],
          }), name: "法律专业知识", gap: isLawMajor ? "需深化专业方向（民商/刑事/知产等）" : "需建立完整法律知识体系", suggestion: "选择 1 个方向系统学习 3-5 本经典教材" },
          { ...skillLevel(isLawMajor ? 3 : 1, 4, "core", {
            standard: "能独立完成案例检索、归纳裁判规则并形成分析结论",
            projects: [
              "用北大法宝/威科先行检索 50 个同类案例并归类整理",
              "针对一个法律争议点做类案裁判文书对比分析",
              "撰写一份完整法律检索报告",
            ],
            resources: ["北大法宝 pkulaw.com", "威科先行", "中国裁判文书网", "《法律检索教程》"],
          }), name: "案例分析与法律检索", gap: "实务核心能力", suggestion: "在北大法宝/威科先行做 50+ 案例检索练习" },
          { ...skillLevel(isLawMajor ? 2 : 1, 4, "core", {
            standard: "能独立撰写规范的起诉状、合同、法律意见书等常用法律文书",
            projects: [
              "临摹 10 份标准合同范本并改写关键条款",
              "撰写 3 份完整诉状和答辩状",
              "为虚构客户撰写一份法律意见书",
            ],
            resources: ["《法律文书写作》", "中华全国律师协会文书范本", "北大法宝合同库"],
          }), name: "法律文书写作", gap: "律师的基本功", suggestion: "临摹 10 份诉状/合同/法律意见书" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能清晰有逻辑地陈述法律观点并进行法庭辩论或谈判",
            projects: [
              "参加 1 次模拟法庭比赛",
              "针对 3 个案例做口头辩论练习",
              "录制 5 次法律观点陈述视频",
            ],
            resources: ["《辩论实战教程》", "B 站辩论赛录像", "《律师实务》"],
          }), name: "逻辑与表达", gap: "庭审和谈判都需要", suggestion: "参加辩论队/模拟法庭" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能阅读英文法律文献和合同，掌握核心法律英语术语",
            projects: [
              "精读 3 份英文合同并翻译核心条款",
              "阅读 1 本英文原版法律著作",
              "整理一份中英法律术语对照表",
            ],
            resources: ["《法律英语》", "Black's Law Dictionary", "LexisNexis 数据库"],
          }), name: "英语法律术语", gap: "涉外业务加分项", suggestion: "阅读 5 本英文原版法律书籍" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能结合行业特点提供有针对性的法律建议",
            projects: [
              "选择 1 个行业做深度调研并输出行业法律风险报告",
              "访谈 2-3 位行业从业者了解业务痛点",
              "为一个真实或虚构公司做合规审查",
            ],
            resources: ["艾瑞咨询行业报告", "行业头部公司年报", "行业垂直媒体"],
          }), name: "行业知识", gap: "专业方向相关", suggestion: "选定行业后深入了解 1-2 个细分领域" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：法律基础夯实`, duration: `${w*2} 周`, goal: isLawMajor ? "梳理已有知识，定位专业方向" : "建立法律知识体系", tasks: [isLawMajor ? "复盘核心专业课，整理知识图谱" : "学习法理学、民法、刑法基础", "选定民商/刑事/知产等专业方向", "做 1 次自我评估"] },
          { phase: `第 ${w*2+1}-${w*3} 周：法律检索`, duration: `${w} 周`, goal: "掌握实务检索技能", tasks: ["学习威科先行/北大法宝使用", "完成 30 个案例检索练习", "整理检索方法论笔记"] },
          { phase: `第 ${w*3+1}-${w*5} 周：文书写作`, duration: `${w*2} 周`, goal: "能独立撰写常用法律文书", tasks: ["临摹 10 份标准合同", "撰写 3 份完整诉状", "找律师/老师点评改进"] },
          { phase: `第 ${w*5+1}-${w*6} 周：实习与求职`, duration: `${w} 周`, goal: "进入律所或法务岗位", tasks: ["投递 20+ 律所/公司法务实习", "准备专业面试题", isLawMajor ? "准备法律职业资格考试" : "了解法考报名流程"] },
        ],
      };
    },
  },
  // 医生
  {
    id: "doctor",
    title: "医生 / 临床医师",
    brief: "用专业能力守护患者健康",
    pitch: "适合有耐心、责任心强、关注生命科学的人",
    match: ["医生", "医师", "临床", "医学"],
    keywords: ["医学", "临床", "解剖", "生理", "病理", "药理", "医院", "病例", "医患", "诊断", "治疗", "手术", "护理", "急救"],
    interests: ["medical", "research", "helping"],
    preferences: ["helping", "analytical"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isMedMajor = /医|临床|医学|护理/.test(major);
      return {
        summary: isMedMajor
          ? "医学是长周期专业路径，关键在临床技能、科研能力和职业资格三重积累"
          : `你从${major}转向医学方向需要重新进入医学教育体系，周期较长需合理规划`,
        skills: [
          { ...skillLevel(isMedMajor ? 3 : 1, 5, "core", {
            standard: "能系统掌握解剖、生理、病理、药理等核心医学基础知识",
            projects: [
              "完成一个系统的解剖学笔记并做思维导图",
              "针对一个系统疾病做完整病理机制梳理",
              "做 50 道病理生理学病例分析题",
            ],
            resources: ["《系统解剖学》人卫版", "《生理学》人卫版", "丁香园 dxy.com", "医脉通 medlive.cn"],
          }), name: "医学基础知识", gap: isMedMajor ? "需深化临床医学核心" : "需从零学习", suggestion: "系统学习解剖、生理、病理、药理" },
          { ...skillLevel(isMedMajor ? 2 : 1, 4, "core", {
            standard: "能独立完成常见疾病的诊断、鉴别诊断和初步治疗方案",
            projects: [
              "实习期间完成 50+ 病例接诊记录",
              "撰写 5 份完整病历",
              "参加 20 次教学查房并做记录",
            ],
            resources: ["《诊断学》人卫版", "《内科学》人卫版", "UpToDate 临床顾问", "丁香园用药助手"],
          }), name: "临床技能", gap: "需大量实践", suggestion: "实习期间完成 50+ 病例" },
          { ...skillLevel(isMedMajor ? 2 : 1, 4, "core", {
            standard: "能独立完成文献检索、课题设计和论文撰写的基本流程",
            projects: [
              "阅读 20 篇专业文献并撰写一篇综述",
              "参与 1 项临床或基础研究课题",
              "撰写 1 篇病例报告或论著",
            ],
            resources: ["PubMed pubmed.ncbi.nlm.nih.gov", "《医学统计学》", "知网 cnki.net", "丁香园科研论坛"],
          }), name: "科研能力", gap: "职称晋升关键", suggestion: "参与 1 项科研项目，尝试发表论文" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能与患者及家属进行有效的病情告知和医患沟通",
            projects: [
              "参加 1 次医患沟通培训课程",
              "实习中完成 10 次以上病情告知演练",
              "录制 3 次模拟医患沟通视频并复盘",
            ],
            resources: ["《医患沟通学》", "中国医师协会沟通培训", "《叙事医学》"],
          }), name: "沟通能力", gap: "医患沟通是核心软技能", suggestion: "参加医患沟通培训，实习中刻意练习" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能阅读英文医学文献并掌握核心医学英语词汇",
            projects: [
              "精读 10 篇英文医学文献并做笔记",
              "翻译 1 篇英文综述",
              "整理一份医学英语词汇表",
            ],
            resources: ["《医学英语词汇学习手册》", "PubMed", "NEJM 中文版"],
          }), name: "英语医学", gap: "查阅文献必备", suggestion: "阅读 10 篇英文医学文献" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：基础夯实`, duration: `${w*2} 周`, goal: "巩固医学核心知识", tasks: ["系统复习解剖、生理、病理", isMedMajor ? "整理专业课笔记" : "完成医学预科学习", "选定专业方向"] },
          { phase: `第 ${w*2+1}-${w*4} 周：临床实践`, duration: `${w*2} 周`, goal: "积累临床经验", tasks: ["完成 30+ 病例接触", "写 5 份完整病历", "参加教学查房"] },
          { phase: `第 ${w*4+1}-${w*5} 周：科研入门`, duration: `${w} 周`, goal: "建立科研思维", tasks: ["阅读 20 篇专业文献", "参与 1 项课题", "尝试写 1 篇综述"] },
        ],
      };
    },
  },
  // 生物医药 / 生物信息研发
  {
    id: "biomedical",
    title: "生物医药 / 生物信息研发",
    brief: "从基因测序到新药开发的交叉技术领域",
    pitch: "适合有科学思维、关注生命科学、愿意做实验的人",
    match: ["生物", "医药", "药", "基因", "制药", "生物工程", "生命科学", "药学", "药理", "免疫", "生化"],
    keywords: ["生物", "基因", "细胞", "实验", "测序", "pcr", "python", "r", "统计", "数据分析", "文献", "科研", "临床", "药理", "化学", "分子", "蛋白", "显微镜"],
    interests: ["medical", "research", "tech", "analysis"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isBioMajor = /生物|医药|药|生命|基因|细胞|化学/.test(major);
      return {
        summary: isBioMajor
          ? `你已有${major}基础，需要在数据分析、实验设计和行业应用上继续深入`
          : `从${major}转向生物医药方向，需要补齐生物学基础和数据分析能力`,
        skills: [
          { ...skillLevel(isBioMajor ? 3 : 1, 4, "core", {
            standard: "能系统掌握基因、蛋白、细胞等分子生物学核心概念与机制",
            projects: [
              "完成 3 个虚拟实验（PCR、Western Blot、克隆）",
              "针对一个信号通路做完整梳理",
              "整理分子生物学知识图谱",
            ],
            resources: ["《分子生物学》", "Khan Academy 生物课程", "B 站分子生物学公开课", "BioRad 虚拟实验室"],
          }), name: "分子生物学基础", gap: "基因/蛋白/细胞是底层语言", suggestion: "系统学习分子生物学，完成 3 个虚拟实验" },
          { ...skillLevel(1, 4, "core", {
            standard: "能用 Python/R 完成基础的基因组数据处理和分析",
            projects: [
              "用 Bioconductor 处理一份 RNA-seq 数据做差异表达分析",
              "完成一份基因组数据可视化报告",
              "参与 1 个开源生物信息项目",
            ],
            resources: ["Bioconductor bioconductor.org", "Rosalind 生物信息练习平台", "《生物信息学：导论与方法》", "Biostars 论坛"],
          }), name: "生物信息学工具", gap: "测序数据分析是核心技能", suggestion: "学习 Python/R 处理基因组数据，用 Bioconductor 做分析" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立设计可控的实验方案并选择合适的统计方法分析结果",
            projects: [
              "设计一份完整实验方案含对照和样本量计算",
              "用 R 完成一份实验数据的统计分析报告",
              "复盘 1 篇文献的实验设计",
            ],
            resources: ["《生物统计学》", "GraphPad Prism 教程", "R 语言统计分析教程"],
          }), name: "实验设计与统计", gap: "实验可重复性依赖严谨设计", suggestion: "学习实验设计原则，掌握假设检验和多重校正" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能快速检索领域文献并撰写结构清晰的综述",
            projects: [
              "用 Zotero 管理 100 篇文献并分类标注",
              "针对一个研究热点撰写一篇综述",
              "做 1 次文献汇报演讲",
            ],
            resources: ["PubMed", "Zotero 文献管理工具", "知网 cnki.net", "《如何阅读医学文献》"],
          }), name: "文献检索与综述", gap: "快速跟踪前沿进展", suggestion: "每周精读 3 篇顶刊文献，用 Zotero 管理" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能理解从靶点发现到药物上市的完整研发链路和监管逻辑",
            projects: [
              "梳理 1 款上市药物的完整研发历程",
              "整理 IND/NDA 申报所需材料清单",
              "对比分析 2 家药企的研发管线",
            ],
            resources: ["《药物研发流程》", "NMPA 官网", "FDA 药物审批数据库", "药智网"],
          }), name: "药物开发流程", gap: "了解从靶点到上市的全链路", suggestion: "学习 IND/NDA 流程，了解临床试验分期" },
          { ...skillLevel(2, 2, "bonus", {
            standard: "能了解 AI 在药物发现各环节的应用场景和工具",
            projects: [
              "用 AlphaFold 预测 1 个蛋白结构并分析",
              "调研 3 个 AI 制药公司案例",
              "阅读 5 篇 AI 制药相关论文",
            ],
            resources: ["AlphaFold alphafold.com", "《人工智能药物研发》", "DeepMind 博客", "ChemRxiv"],
          }), name: "AI 辅助药物发现", gap: "AI 时代的前沿方向", suggestion: "了解 AlphaFold、分子生成模型等应用" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：生物学基础`, duration: `${w*2} 周`, goal: "建立分子生物学核心认知", tasks: ["学习分子生物学/细胞生物学核心课程", "完成 3 个虚拟实验（如 PCR 模拟）", "建立生物学知识框架"] },
          { phase: `第 ${w*2+1}-${w*4} 周：数据分析技能`, duration: `${w*2} 周`, goal: "掌握生物信息学工具", tasks: ["学习 Python/R 基础", "用 Bioconductor 处理 RNA-seq 数据", "完成 1 个差异表达分析项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：行业实践`, duration: `${w} 周`, goal: "了解真实研发场景", tasks: ["阅读 10 份药企研发管线报告", "参与 1 个开源生物信息项目", "准备面试作品集"] },
        ],
      };
    },
  },
  // 教师
  {
    id: "teacher",
    title: "教师 / 培训师",
    brief: "把知识传递给学生并点燃学习热情",
    pitch: "适合爱表达、乐于助人、有学科热情的人",
    match: ["教师", "老师", "教育", "培训师"],
    keywords: ["教育", "教学", "培训", "老师", "课程", "学生", "教案", "ppt", "演讲", "出题", "教师资格证"],
    interests: ["education", "communication", "helping"],
    preferences: ["helping", "communication"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向教育方向需要学科功底、教学设计和课堂管理三大核心能力",
        skills: [
          { ...skillLevel(2, 4, "core", {
            standard: "建立所教学科的完整知识体系，能独立梳理知识图谱并解答常见疑难",
            projects: ["整理一份覆盖核心知识点的学科思维导图", "为 1 个单元设计知识进阶路线图"],
            resources: ["人教版/北师大版教材及教师用书", "学科对应的国家课程标准文档", "中国大学 MOOC 学科公开课", "学科经典教材（如《高等数学》同济版）"],
          }), name: "学科知识", gap: "教学的根本", suggestion: "梳理学科知识体系，建立完整框架" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立运用 ADDIE/BOPPPS 模型设计完整教案，包含目标、活动、评估闭环",
            projects: ["设计 3 份完整教案并找同伴互评改进", "为同一知识点设计 2 种不同教学策略并对比效果"],
            resources: ["《教学设计原理》加涅", "ADDIE 模型中文教程", "国家中小学智慧教育平台优秀课例", "B站 BOPPPS 教学模型讲解"],
          }), name: "教学设计", gap: "把知识转化为学生能吸收的内容", suggestion: "学习 ADDIE 模型，设计 5 份完整教案" },
          { ...skillLevel(1, 3, "core", {
            standard: "能维持良好课堂秩序，灵活应对常见纪律问题并调动学生参与",
            projects: ["观摩 10 节优秀课堂录像并输出反思报告", "设计 1 套班级常规管理流程和奖惩机制"],
            resources: ["《正面管教》简·尼尔森", "《高效能教师》哈里·王", "国家中小学智慧教育平台名师课例", "B站 课堂管理策略专题"],
          }), name: "课堂管理", gap: "维持教学秩序的软技能", suggestion: "观摩 10 节优秀课堂录像并写反思" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能熟练使用常见教学平台和 AI 工具辅助备课、出题与学情分析",
            projects: ["用 AI 工具生成 1 套单元测试题并人工校改", "在希沃/雨课堂平台设计 1 节互动课"],
            resources: ["希沃白板官方教程 seewo.com", "雨课堂教师手册", "教育部 AI 教育应用典型案例", "国家中小学智慧教育平台"],
          }), name: "教育技术", gap: "AI 时代必备", suggestion: "学习用 AI 工具辅助备课和出题" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能清晰生动地讲授知识，控制语速节奏并有效运用肢体语言",
            projects: ["每周完成 1 次试讲并录像自评", "参加 1 次演讲俱乐部（如 Toastmasters）活动"],
            resources: ["《TED 演讲的力量》克里斯·安德森", "Toastmasters 中文官网", "B站 名师公开课演讲技巧合集", "得到《怎样成为演讲高手》"],
          }), name: "沟通表达", gap: "教学是表演艺术", suggestion: "每周做 1 次试讲练习" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：学科知识梳理`, duration: `${w} 周`, goal: "建立完整学科框架", tasks: ["整理学科知识图谱", "阅读 3 本学科专业书籍", "输出学科思维导图"] },
          { phase: `第 ${w+1}-${w*2} 周：教学设计`, duration: `${w} 周`, goal: "掌握教学设计方法", tasks: ["学习 ADDIE / BOPPPS 模型", "设计 3 份完整教案", "找同伴互评改进"] },
          { phase: `第 ${w*2+1}-${w*3} 周：试讲演练`, duration: `${w} 周`, goal: "提升课堂表达", tasks: ["每周 1 次试讲（30 分钟）", "录视频回看改进", "学习优秀课堂案例"] },
        ],
      };
    },
  },
  // HR
  {
    id: "hr",
    title: "HR / 人力资源",
    brief: "帮助公司找到并留住对的人",
    pitch: "适合善于沟通、关注人、喜欢组织协调的人",
    match: ["hr", "人力资源", "招聘", "薪酬", "组织发展"],
    keywords: ["hr", "人力", "招聘", "面试", "员工", "组织", "培训", "薪酬", "绩效", "okr", "kpi", "员工关系", "企业文化"],
    interests: ["people", "communication", "business"],
    preferences: ["communication", "teamwork", "helping"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向 HR 方向需要建立招聘/培训/绩效/薪酬等模块的专业能力",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成 JD 撰写、简历筛选、面试评估全流程，熟练运用 STAR 法",
            projects: ["为 3 个岗位撰写 JD 并完成 20 次模拟面试", "整理 50 份简历筛选评估报告"],
            resources: ["《招聘面试新方法》许安东尼", "BOSS 直聘/猎聘企业版后台", "得到《面试官训练营》", "拉勾网 STAR 面试法专题"],
          }), name: "招聘与面试", gap: "HR 最常接触的模块", suggestion: "完成 50+ 简历筛选 + 20 次面试练习" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立设计并交付一个完整培训项目，覆盖需求分析、课程开发和效果评估",
            projects: ["设计 1 个新员工入职培训项目并交付", "为某岗位开发 1 门 30 分钟内训课程"],
            resources: ["《培训师 21 项技能》段烨", "柯氏四级评估模型资料", "企业培训体系建设指南", "极客时间《培训管理实战》"],
          }), name: "员工培训", gap: "人才发展的核心", suggestion: "设计并交付 1 个完整培训项目" },
          { ...skillLevel(1, 3, "core", {
            standard: "能设计 KPI/OKR 体系并理解薪酬结构，独立完成基础薪酬测算",
            projects: ["为 1 个部门设计 OKR 体系并与业务对齐", "测算 1 套 10 人团队的薪酬方案"],
            resources: ["《OKR：源于英特尔和谷歌的目标管理利器》约翰·杜尔", "《薪酬管理》乔治·米尔科维奇", "极客时间《OKR 实战指南》", "36氪 HR 频道"],
          }), name: "绩效与薪酬", gap: "专业模块", suggestion: "学习 KPI/OKR 设计，理解薪酬结构" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "熟悉劳动合同法、社保及用工合规要点，能处理常见劳动争议",
            projects: ["梳理 1 套员工入职到离职全流程合规清单", "分析 5 个劳动争议典型案例并输出应对方案"],
            resources: ["《中华人民共和国劳动合同法》全文", "《HR 全程法律顾问》", "人社部官方政策法规库", "极客时间《HR 法律风险防控》"],
          }), name: "劳动法基础", gap: "HR 工作底线", suggestion: "学习劳动合同法、社保法规" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能高效处理跨部门沟通与员工关系冲突，掌握基础谈判技巧",
            projects: ["组织 1 次跨部门协作会议并输出纪要", "处理 1 个模拟员工关系冲突案例"],
            resources: ["《非暴力沟通》马歇尔·卢森堡", "《关键对话》科里·帕特森", "得到《有效沟通训练》", "HBR 哈佛商业评论中文版"],
          }), name: "沟通与协调", gap: "需要服务全员", suggestion: "练习跨部门沟通技巧" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：HR 模块认知`, duration: `${w} 周`, goal: "了解 HR 六大模块", tasks: ["阅读《HR 全程法律顾问》", "整理六大模块笔记", "确定自己感兴趣的方向"] },
          { phase: `第 ${w+1}-${w*2} 周：招聘实战`, duration: `${w} 周`, goal: "掌握招聘全流程", tasks: ["练习 JD 撰写", "面试 10 位候选人并写评估", "学习 STAR 面试法"] },
          { phase: `第 ${w*2+1}-${w*3} 周：其他模块`, duration: `${w} 周`, goal: "了解其他模块基础", tasks: ["学习 OKR/KPI 设计", "了解薪酬结构", "学习劳动法基础"] },
        ],
      };
    },
  },
  // 财务
  {
    id: "finance",
    title: "财务 / 会计",
    brief: "用数字和制度守护公司资产",
    pitch: "适合细致严谨、喜欢数字、关注合规的人",
    match: ["财务", "会计", "审计", "税务", "cpa"],
    keywords: ["财务", "会计", "审计", "税务", "cpa", "报表", "预算", "增值税", "所得税", "做账", "金蝶", "用友", "sap"],
    interests: ["finance", "analysis", "logic"],
    preferences: ["analytical", "independent"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向财务/会计方向需要建立会计基础、税务知识和实操能力",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "掌握复式记账原理，能独立完成企业全盘账务处理和期末结转",
            projects: ["为一家模拟公司完成 1 个月的全盘账务处理", "整理 50 笔经济业务并编写会计分录"],
            resources: ["《基础会计》中国人民大学出版社", "初级会计职称官方教材", "中华会计网校入门课程"],
          }), name: "会计基础", gap: "行业入门必学", suggestion: "学习基础会计、初级会计实务" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立阅读三大报表并进行盈利、偿债、营运能力分析",
            projects: ["分析 3 家上市公司年报并输出财务分析报告", "搭建一个行业财务对比模型"],
            resources: ["《财务报表分析》中国人民大学出版社", "巨潮资讯网年报数据", "雪球/慧博财经分析报告"],
          }), name: "财务报表分析", gap: "财务核心能力", suggestion: "分析 5 家上市公司的财务报表" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "掌握主要税种的计算和申报流程，能处理常见税务实务",
            projects: ["为一家模拟企业完成 1 个季度的纳税申报", "整理常见税务筹划案例 5 个"],
            resources: ["国家税务总局官网政策法规", "《税法》CPA 教材", "中国税务报"],
          }), name: "税务知识", gap: "实务高频问题", suggestion: "学习增值税、企业所得税、个人所得税" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "熟练使用常用函数和数据透视表，能独立完成财务建模和分析",
            projects: ["用 Excel 搭建 3 年财务预测模型", "做一个含数据透视表的多维度成本分析表"],
            resources: ["《Excel 应用大全》Excel Home", "微软官方 Excel 培训", "B站 Excel 财务实战教程"],
          }), name: "Excel 进阶", gap: "财务工作核心工具", suggestion: "学习 VLOOKUP、数据透视表、常用函数" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能独立完成任一主流财务软件的建账、凭证录入和报表生成",
            projects: ["用用友/金蝶完成 1 个完整账套的建账到结账", "在 SAP 系统中走通一笔采购到付款流程"],
            resources: ["用友/金蝶官方试用与教程", "SAP Learning Hub", "B站财务软件实操教程"],
          }), name: "财务软件", gap: "加分项", suggestion: "学习用友/金蝶/SAP 任一软件基础操作" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：会计基础`, duration: `${w*2} 周`, goal: "建立会计知识框架", tasks: ["学习《基础会计》", "做 50 道会计分录练习", "理解复式记账原理"] },
          { phase: `第 ${w*2+1}-${w*3} 周：财务报表`, duration: `${w} 周`, goal: "能看懂和分析报表", tasks: ["学习三大报表结构", "分析 3 家上市公司年报", "做 1 份财务分析报告"] },
          { phase: `第 ${w*3+1}-${w*4} 周：税务与实操`, duration: `${w} 周`, goal: "掌握基础税务知识", tasks: ["学习主要税种", "做 10 个税务计算题", "了解发票管理和申报流程"] },
        ],
      };
    },
  },
  // 咨询
  {
    id: "consultant",
    title: "咨询顾问",
    brief: "用结构化思维帮客户解决商业难题",
    pitch: "适合逻辑强、爱分析、喜欢和人打交道的人",
    match: ["咨询", "战略", "管理咨询", "顾问"],
    keywords: ["咨询", "战略", "顾问", "商业", "ppt", "案例", "行业研究", "case", "面试", "mckinsey", "bcg", "bain"],
    interests: ["analysis", "business", "communication", "logic"],
    preferences: ["analytical", "communication", "leading"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向咨询行业需要建立结构化思维、商业分析能力和 PPT 表达三大支柱",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "能运用 MECE、金字塔原理等框架拆解复杂商业问题并结构化输出",
            projects: ["完成 20 道 case 练习并整理解题框架", "为 1 个真实商业问题输出结构化分析报告"],
            resources: ["《金字塔原理》芭芭拉·明托", "Case in Point Marc Cosentino", "沃顿商学院 Case 学习库"],
          }), name: "结构化思维", gap: "咨询的核心方法论", suggestion: "学习金字塔原理，做 20 道 case 练习" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成行业研究和商业模式分析，输出有洞察的研究报告",
            projects: ["撰写 1 份完整行业研究报告（含市场规模、竞争格局）", "拆解 3 家公司的商业模式并画布化"],
            resources: ["《发现利润区》亚德里安·斯莱沃斯基", "艾瑞咨询/亿欧智库行业报告", "36氪/虎嗅商业案例"],
          }), name: "商业分析", gap: "理解行业和商业模式", suggestion: "阅读 10 份行业研究报告，分析 3 个商业模式" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立制作咨询级 PPT，逻辑清晰、视觉专业、信息密度高",
            projects: ["临摹 20 页顶级咨询公司 PPT 并整理模板库", "为 1 个 case 制作完整汇报 PPT"],
            resources: ["《麦肯锡教我的写作武器》高杉尚孝", "PPT 顶级咨询模板资源（咨询范）", "B站咨询 PPT 制作教程"],
          }), name: "PPT 与表达", gap: "咨询的核心交付物", suggestion: "临摹 20 份顶级咨询报告 PPT" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能用 Excel 建立业务量化模型，支撑市场规模和财务测算",
            projects: ["搭建 1 个市场规模测算（TAM/SAM/SOM）模型", "做 1 个投资回报（ROI）分析模型"],
            resources: ["《商业建模与分析》 Wayne Winston", "Wall Street Prep 建模课程", "Excel Home 案例库"],
          }), name: "数据建模", gap: "高级分析技能", suggestion: "学习 Excel 数据建模基础" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能阅读英文商业报告并进行商务级别的口头和书面沟通",
            projects: ["精读 10 篇 BCG/McKinsey 英文报告并整理观点", "用英文完成 1 份 5 页的商业备忘录"],
            resources: ["McKinsey/BCG 官网英文洞察", "《HBR 哈佛商业评论》英文版", "The Economist 经济学人"],
          }), name: "英语商务", gap: "外资所必需", suggestion: "阅读 BCG/McKinsey 英文报告" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：结构化思维`, duration: `${w} 周`, goal: "建立咨询思维方法论", tasks: ["阅读《金字塔原理》", "每天做 1 道 case 练习", "整理 5 个分析框架"] },
          { phase: `第 ${w+1}-${w*2} 周：商业分析`, duration: `${w} 周`, goal: "建立商业 sense", tasks: ["阅读 10 份行业报告", "拆解 3 个公司商业模式", "写 2 篇行业分析文章"] },
          { phase: `第 ${w*2+1}-${w*3} 周：PPT 表达`, duration: `${w} 周`, goal: "掌握咨询级 PPT 制作", tasks: ["临摹 20 页顶级咨询 PPT", "自己做 1 份完整 case PPT", "找同伴/老师点评"] },
        ],
      };
    },
  },
  // 芯片 / 半导体工程师
  {
    id: "chip-engineer",
    title: "芯片 / 半导体工程师",
    brief: "从集成电路设计到制造封测的全链路技术",
    pitch: "适合对底层硬件和物理极限有好奇心的人",
    match: ["芯片", "半导体", "集成电路", "ic", "fpga", "verilog", "版图", "晶圆", "制程"],
    keywords: ["verilog", "fpga", "数字电路", "模拟电路", "半导体", "芯片", "ic", "版图", "eda", "cadence", "synopsys", "物理", "电子", "电路", "rtl", "soc"],
    interests: ["tech", "build", "research"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isEeMajor = /电子|电气|通信|微电子|物理/.test(major);
      return {
        summary: isEeMajor
          ? `你已有${major}基础，需在先进制程、EDA工具和系统架构上持续深入`
          : `从${major}转向芯片方向需要补齐数模电基础、硬件描述语言和流片流程`,
        skills: [
          { ...skillLevel(isEeMajor ? 3 : 1, 4, "core", {
            standard: "掌握数模电核心原理，能完成基本电路分析与仿真验证",
            projects: ["用 LTspice 完成 5 个模拟电路仿真", "设计并仿真一个基本放大器电路"],
            resources: ["《模拟电子技术基础》华成英", "《数字电路与逻辑设计》", "LTspice 官方教程"],
          }), name: "数字/模拟电路", gap: "芯片设计的物理基础", suggestion: "学习 CMOS 原理，完成 5 个电路仿真项目" },
          { ...skillLevel(1, 4, "core", {
            standard: "能用 Verilog/SystemVerilog 独立完成模块设计、仿真和综合",
            projects: ["用 Verilog 实现一个 RISC-V 小型处理器核", "完成 1 个 UART/SPI 控制器的设计与仿真"],
            resources: ["《Verilog HDL 高级数字设计》Michael Ciletti", "HDLBits 在线练习平台", "SystemVerilog 验证方法学"],
          }), name: "Verilog / SystemVerilog", gap: "硬件描述语言是设计入口", suggestion: "完成从 RTL 到综合的全流程练习" },
          { ...skillLevel(1, 3, "core", {
            standard: "能使用主流 EDA 工具完成基本设计流程，包括 schematic、layout 和仿真",
            projects: ["用 Cadence Virtuoso 完成 1 个运放版图设计", "用开源 OpenLane 走通 1 个 RTL-to-GDS 流程"],
            resources: ["Cadence 官方培训教程", "Synopsys 学术版教程", "OpenLane 开源 EDA 文档"],
          }), name: "EDA 工具", gap: "Cadence / Synopsys 是行业标准", suggestion: "学习 IC Compiler、Virtuoso 基础操作" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解 CPU/GPU/SoC 的体系结构原理，能进行基础性能分析",
            projects: ["用 Verilog 搭建一个 5 级流水线 CPU 并仿真", "分析 1 款开源 SoC 架构并输出笔记"],
            resources: ["《计算机体系结构：量化研究方法》Hennessy", "《计算机组成与设计》Patterson", "南京大学 ICS 课程公开课"],
          }), name: "计算机体系结构", gap: "理解 CPU/GPU/SoC 架构", suggestion: "阅读《计算机体系结构：量化研究方法》" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解先进制程设计规则和工艺协同优化的基本概念",
            projects: ["阅读 3 篇先进制程相关论文并整理笔记", "调研 1 家晶圆厂的先进制程路线图"],
            resources: ["IEEE Xplore 论文库", "台积电/三星先进制程白皮书", "半导体行业观察公众号"],
          }), name: "先进制程知识", gap: "7nm/5nm 设计规则", suggestion: "了解 DTCO 和工艺协同优化概念" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：电路基础`, duration: `${w*2} 周`, goal: "建立数模电核心认知", tasks: ["学习 CMOS 模拟电路", "用 LTspice 做 5 个仿真", "学习数字逻辑设计"] },
          { phase: `第 ${w*2+1}-${w*4} 周：HDL + EDA`, duration: `${w*2} 周`, goal: "掌握硬件描述语言和工具链", tasks: ["学习 Verilog/SystemVerilog", "完成 1 个小型 SoC 设计", "学习综合与时序分析"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实战`, duration: `${w} 周`, goal: "完成可展示的设计项目", tasks: ["用开源 EDA 做完整流片模拟", "参加 IC 设计竞赛", "准备面试作品集"] },
        ],
      };
    },
  },
  // 网络安全工程师
  {
    id: "security-engineer",
    title: "网络安全工程师",
    brief: "守护数字世界的攻防前线",
    pitch: "适合喜欢破解谜题、关注安全攻防的人",
    match: ["网络安全", "信息安全", "渗透测试", "安全工程师", "攻防", "soc", "安全运营"],
    keywords: ["安全", "渗透", "漏洞", "攻防", "加密", "密码学", "python", "linux", "wireshark", "burp", "metasploit", "防火墙", "逆向", "恶意代码", "审计", "合规"],
    interests: ["tech", "research", "build"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向网络安全需要建立攻防思维、工具链熟练度和安全合规知识体系",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "深入理解常见网络协议，能独立进行网络流量抓包和问题分析",
            projects: ["用 Wireshark 抓取并分析 20 种网络协议数据包", "搭建一个小型企业网络并配置路由与防火墙"],
            resources: ["《TCP/IP 详解》卷一 W. Richard Stevens", "Wireshark 官方文档", "Cisco Networking Academy"],
          }), name: "网络协议与架构", gap: "不理解网络就无法保护网络", suggestion: "深入理解 TCP/IP、HTTP、DNS，用 Wireshark 抓包分析" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握 OWASP Top 10 漏洞原理，能在靶机环境完成完整渗透测试流程",
            projects: ["在 Hack The Box / VulnHub 完成 10 个靶机渗透", "对 1 个开源 Web 应用做完整渗透测试并输出报告"],
            resources: ["《Web 安全深度剖析》", "OWASP 官方测试指南", "PortSwigger Web Security Academy"],
          }), name: "渗透测试", gap: "红队视角是安全核心", suggestion: "学习 OWASP Top 10，在靶机上做 10 次渗透练习" },
          { ...skillLevel(1, 3, "core", {
            standard: "能识别常见代码漏洞并提供修复方案，具备安全编码能力",
            projects: ["审计 1 个开源项目并输出漏洞清单", "为 1 个 Web 应用实现完整的输入校验和鉴权机制"],
            resources: ["《白帽子讲 Web 安全》吴翰清", "OWASP ASVS 标准文档", "SonarQube / Semgrep 静态扫描工具"],
          }), name: "安全开发与代码审计", gap: "安全左移趋势", suggestion: "学习常见漏洞原理，审计 5 个开源项目代码" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "掌握常见加密算法原理和应用场景，理解 PKI 体系",
            projects: ["用 Python 实现对称/非对称加密通信小工具", "搭建 1 个基于 HTTPS 证书的本地服务并分析握手流程"],
            resources: ["《密码学原理与实践》Douglas Stinson", "Coursera Cryptography I Dan Boneh", "RFC 5280 PKI 标准"],
          }), name: "密码学基础", gap: "加密是安全的基石", suggestion: "学习对称/非对称加密、哈希、PKI 体系" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "熟悉等保 2.0 和常见合规框架，能配合完成合规评估",
            projects: ["为 1 家模拟企业做等保 2.0 测评差距分析", "整理 1 份 ISO 27001 控制项落地清单"],
            resources: ["《网络安全等级保护 2.0》标准解读", "GB/T 22239-2019 国标文档", "ISO/IEC 27001 官方文档"],
          }), name: "安全合规", gap: "等保、GDPR、ISO27001", suggestion: "学习等保 2.0 和常见合规框架" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能使用主流逆向工具分析简单二进制程序结构和行为",
            projects: ["用 Ghidra 分析 1 个 CTF 逆向题并写 writeup", "逆向分析 1 个简单恶意样本并输出行为报告"],
            resources: ["《逆向工程核心原理》李承远", "IDA Pro 官方手册", "Ghidra 官方教程"],
          }), name: "逆向工程", gap: "高级安全技能", suggestion: "学习 IDA Pro / Ghidra 基础" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：网络与系统基础`, duration: `${w*2} 周`, goal: "建立网络攻防基础", tasks: ["学习 TCP/IP 协议栈", "配置 Linux 服务器", "用 Wireshark 分析 20 个数据包"] },
          { phase: `第 ${w*2+1}-${w*4} 周：渗透测试`, duration: `${w*2} 周`, goal: "掌握攻防技能", tasks: ["学习 OWASP Top 10", "在 Hack The Box 上完成 10 个靶机", "学习 Burp Suite 和 Metasploit"] },
          { phase: `第 ${w*4+1}-${w*5} 周：安全项目`, duration: `${w} 周`, goal: "积累攻防作品", tasks: ["写 3 篇漏洞分析报告", "参加 CTF 竞赛", "准备安全面试"] },
        ],
      };
    },
  },
  // 游戏开发 / 设计师
  {
    id: "game-dev",
    title: "游戏开发 / 设计师",
    brief: "用代码和创意构建虚拟世界",
    pitch: "适合热爱游戏、想亲手做一款游戏的人",
    match: ["游戏", "game", "unity", "unreal", "游戏策划", "游戏开发", "游戏设计"],
    keywords: ["游戏", "unity", "unreal", "c#", "c++", "策划", "关卡", "原画", "3d", "maya", "blender", "lua", "ue", "gameplay", "数值"],
    interests: ["tech", "creative", "build", "design"],
    preferences: ["creative", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isDev = /开发|程序|计算机|软件/.test(major);
      return {
        summary: isDev
          ? "你已有编程基础，需要补齐游戏设计思维和引擎工具链"
          : "转向游戏方向需要在编程/美术/策划中选择主攻方向并深入",
        skills: [
          { ...skillLevel(isDev ? 3 : 1, 4, "core", {
            standard: "能独立使用 Unity 或 Unreal 完成完整游戏功能开发，理解引擎核心子系统",
            projects: ["用 Unity/Unreal 完成 3 个微游戏（2D/3D/物理）", "为 1 个游戏实现完整的 UI、存档和场景管理"],
            resources: ["Unity 官方 Learn 平台", "Unreal Engine 官方文档", "B站 Unity/UE 中文教程"],
          }), name: isDev ? "游戏引擎进阶" : "游戏引擎基础", gap: "Unity/Unreal 是行业标准", suggestion: isDev ? "深入 Unity DOTS / UE5 Niagara" : "完成官方入门教程，做 3 个小 Demo" },
          { ...skillLevel(1, 4, "core", {
            standard: "理解核心循环、心流、难度曲线等设计原理，能输出可玩的设计文档",
            projects: ["拆解 5 款游戏的核心循环并输出分析报告", "为 1 个原创游戏玩法输出完整设计文档"],
            resources: ["《游戏设计艺术》Jesse Schell", "《通关！游戏设计之道》Scott Rogers", "GDC 演讲视频合集"],
          }), name: "游戏设计原理", gap: "机制、叙事、心流", suggestion: "阅读《游戏设计艺术》，拆解 5 款游戏核心循环" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立实现状态机、寻路、碰撞检测等核心 Gameplay 系统",
            projects: ["实现一个带 AI 寻路和状态机的敌人系统", "做一套完整的角色控制和技能系统"],
            resources: ["《Unity 游戏设计与实现》", "Game Programming Patterns Robert Nystrom", "Catlike Coding Unity 教程"],
          }), name: "Gameplay 编程", gap: "物理、AI、动画系统", suggestion: "实现状态机、寻路、碰撞检测" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "掌握色彩、构图、灯光基础，能产出可看的原型美术风格",
            projects: ["为 1 个游戏原型设计完整的 UI 视觉风格", "用 Blender/PS 做 1 套简单的游戏资产"],
            resources: ["《色彩与光线》James Gurney", "Blender 官方教程", "Polycount Wiki 游戏美术"],
          }), name: "美术审美", gap: "程序和美术的桥梁", suggestion: "学习色彩理论和构图，能做出可看的原型" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解状态同步与帧同步原理，能实现基础的多人联机功能",
            projects: ["用 Mirror/Photon 实现 1 个 2 人对战 Demo", "为 1 个游戏增加房间和匹配功能"],
            resources: ["《网络多人游戏架构与编程》Glenn Fiedler", "Unity Mirror 开源文档", "Photon 官方教程"],
          }), name: "网络同步", gap: "多人游戏核心", suggestion: "学习状态同步和帧同步原理" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：引擎入门`, duration: `${w} 周`, goal: "熟悉 Unity 或 Unreal", tasks: ["完成引擎官方基础教程", "做 3 个微游戏（2D/3D/物理）", "学习资产管管线"] },
          { phase: `第 ${w+1}-${w*3} 周：游戏设计`, duration: `${w*2} 周`, goal: "理解游戏设计方法论", tasks: ["阅读《游戏设计艺术》", "拆解 5 款游戏的核心循环", "设计自己的小游戏方案"] },
          { phase: `第 ${w*3+1}-${w*5} 周：完整项目`, duration: `${w*2} 周`, goal: "完成可展示的游戏作品", tasks: ["从 0 开发 1 个完整游戏", "上架 itch.io 或 Steam", "准备游戏公司面试"] },
        ],
      };
    },
  },
  // 建筑 / 土木工程师
  {
    id: "civil-engineer",
    title: "建筑 / 土木工程师",
    brief: "用结构力学和空间思维建造实体世界",
    pitch: "适合喜欢空间设计、关注城市与基础设施的人",
    match: ["建筑", "土木", "结构", "工程造价", "bim", "建造师", "城市规划"],
    keywords: ["建筑", "土木", "结构", "cad", "bim", "revit", "造价", "施工", "混凝土", "钢结构", "力学", "测绘", "岩土", "给排水", "暖通"],
    interests: ["build", "design", "tech"],
    preferences: ["analytical", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isCivil = /建筑|土木|结构|工程/.test(major);
      return {
        summary: isCivil
          ? `你已有${major}基础，需在 BIM 数字化、可持续设计和项目管理上继续深入`
          : `从${major}转向建筑/土木需要补齐力学基础和工程制图能力`,
        skills: [
          { ...skillLevel(isCivil ? 3 : 1, 4, "core", {
            standard: "掌握结构力学原理和常见结构设计规范，能完成基本构件的设计计算",
            projects: ["完成 5 道混凝土/钢结构构件设计计算题", "为 1 个小型建筑做结构方案选型和验算"],
            resources: ["《结构力学》龙驭球", "《混凝土结构设计原理》东南大学", "GB 50010/50017 国家规范"],
          }), name: "结构力学与设计", gap: "建筑安全的根基", suggestion: "学习结构力学、混凝土/钢结构设计" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成小型建筑的 BIM 建模，掌握 Revit/Tekla 基本工作流",
            projects: ["用 Revit 完成 1 栋 3 层建筑的完整 BIM 模型", "做 1 次管线综合碰撞检测并输出报告"],
            resources: ["Autodesk Revit 官方培训", "中国 BIM 门户网", "B站 Revit 系统教程"],
          }), name: "BIM 与数字化", gap: "行业转型方向", suggestion: "学习 Revit / Tekla，完成 1 个 BIM 建模项目" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解工程造价构成和项目管理流程，能完成基础造价编制",
            projects: ["为 1 个小型工程编制工程量清单和造价预算", "用 Project 编制 1 个工程施工进度计划"],
            resources: ["《工程造价计价与控制》", "广联达造价软件教程", "《建设工程项目管理》建造师教材"],
          }), name: "工程经济与管理", gap: "造价、进度、质量", suggestion: "学习工程造价和项目管理基础" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "精通 AutoCAD 基本操作，能独立绘制符合规范的施工图",
            projects: ["用 AutoCAD 绘制 1 套完整的小型建筑施工图", "整理 1 套常用图块和模板库"],
            resources: ["《AutoCAD 建筑绘图教程》", "Autodesk 官方帮助文档", "B站 AutoCAD 建筑制图教程"],
          }), name: "CAD 制图", gap: "工程师的基本功", suggestion: "精通 AutoCAD，能独立出施工图" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解 LEED/绿建评价标准，能进行基础绿色设计方案评估",
            projects: ["为 1 个建筑方案做绿建星级自评估", "整理 1 份绿色节能技术应用清单"],
            resources: ["《绿色建筑评价标准》GB/T 50378", "LEED 官方标准文档", "中国绿色建筑与节能委员会"],
          }), name: "绿色建筑设计", gap: "双碳背景下的趋势", suggestion: "学习 LEED / 绿建标准" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：力学与材料`, duration: `${w*2} 周`, goal: "建立结构分析能力", tasks: ["复习结构力学核心", "学习混凝土/钢结构设计规范", "做 5 道结构计算题"] },
          { phase: `第 ${w*2+1}-${w*4} 周：BIM + 软件`, duration: `${w*2} 周`, goal: "掌握数字化工具", tasks: ["学习 Revit 建模", "学习 Navisworks 碰撞检测", "完成 1 个小型建筑 BIM 模型"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "积累工程经验", tasks: ["参与 1 个真实项目实习", "整理作品集", "准备注册考试资料"] },
        ],
      };
    },
  },
  // 机械 / 自动化工程师
  {
    id: "mechanical-engineer",
    title: "机械 / 自动化工程师",
    brief: "从精密零件到智能产线的实体创造",
    pitch: "适合喜欢动手、对物理世界有掌控欲的人",
    match: ["机械", "自动化", "机器人", "机电", "plc", "数控", "工业设计", "cae"],
    keywords: ["机械", "cad", "solidworks", "自动化", "plc", "机器人", "数控", "cae", "ansys", "力学", "材料", "液压", "气动", "嵌入式", "控制"],
    interests: ["tech", "build", "research"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isMech = /机械|机电|自动化|控制/.test(major);
      return {
        summary: isMech
          ? `你已有${major}基础，需在智能控制、机器人和数字化仿真上继续深入`
          : `从${major}转向机械/自动化需要补齐力学、制图和控制理论基础`,
        skills: [
          { ...skillLevel(isMech ? 3 : 1, 4, "core", {
            standard: "能独立完成中等复杂零件的三维建模和工程图，公差标注规范",
            projects: ["减速器输出轴建模与出图", "小型装配体（如阀门）设计与BOM", "基于SolidWorks的钣金件设计"],
            resources: ["《机械设计手册》（成大先）", "SolidWorks官方培训教程", "B站SolidWorks进阶教程"],
          }), name: "机械设计与制图", gap: "SolidWorks / CATIA 是核心工具", suggestion: "完成 10 个零件建模 + 2 个装配体设计" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立编写PLC梯形图程序，完成简单自动化产线控制",
            projects: ["基于S7-1200的传送带分拣系统", "十字路口交通灯PLC控制", "自动化水箱液位控制"],
            resources: ["《电气控制与PLC技术》（西门子S7-1200）", "西门子工业支持中心", "B站PLC编程入门教程"],
          }), name: "自动化控制", gap: "PLC / 嵌入式 / 伺服系统", suggestion: "学习西门子 PLC 编程，做 1 个自动化产线模拟" },
          { ...skillLevel(1, 3, "core", {
            standard: "能用ANSYS完成结构静力学和热分析，解读仿真结果",
            projects: ["悬臂梁应力分析", "齿轮接触应力仿真", "简单零件热变形分析"],
            resources: ["《ANSYS工程分析实例教程》", "SimCafe结构分析教程", "B站ANSYS有限元分析教程"],
          }), name: "仿真与 CAE", gap: "虚拟验证代替物理试错", suggestion: "学习 ANSYS / Abaqus 基础仿真" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能基于STM32完成电机控制和传感器数据采集",
            projects: ["STM32直流电机PWM调速", "基于RTOS的多传感器数据采集系统", "智能小车循迹控制"],
            resources: ["《STM32库开发实战指南》（野火）", "正点原子STM32教程", "STM32 HAL库官方文档"],
          }), name: "嵌入式系统", gap: "智能硬件的关键", suggestion: "学习 STM32 + RTOS，控制电机和传感器" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能用OpenCV实现简单缺陷检测算法",
            projects: ["基于OpenCV的零件表面缺陷检测", "产品尺寸自动测量系统", "颜色识别分拣系统"],
            resources: ["《OpenCV计算机视觉编程攻略》", "OpenCV官方教程", "B站OpenCV入门教程"],
          }), name: "机器视觉", gap: "工业 4.0 方向", suggestion: "学习 OpenCV 做缺陷检测项目" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：机械基础`, duration: `${w*2} 周`, goal: "掌握机械设计核心", tasks: ["学习机械原理和材料力学", "用 SolidWorks 建模 10 个零件", "学习公差配合和工程制图"] },
          { phase: `第 ${w*2+1}-${w*4} 周：自动化与控制`, duration: `${w*2} 周`, goal: "掌握自动化技能", tasks: ["学习 PLC 梯形图编程", "学习嵌入式控制", "做 1 个小型自动化装置"] },
          { phase: `第 ${w*4+1}-${w*5} 周：综合项目`, duration: `${w} 周`, goal: "完成可展示的项目", tasks: ["设计并制作 1 个机电一体化作品", "写技术报告", "准备面试"] },
        ],
      };
    },
  },
  // 新能源 / 碳中和工程师
  {
    id: "new-energy",
    title: "新能源 / 碳中和工程师",
    brief: "推动能源转型与可持续发展的核心技术岗",
    pitch: "适合关注气候变化、想做有社会价值的技术工作的人",
    match: ["新能源", "碳中和", "光伏", "储能", "esg", "双碳", "风电", "电池", "能源"],
    keywords: ["新能源", "光伏", "储能", "电池", "风电", "碳", "esg", "能源", "电力", "热力学", "化学", "材料", "数据分析", "环保", "电力电子"],
    interests: ["tech", "research", "build"],
    preferences: ["analytical", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isEnergy = /能源|电力|化学|材料|环境/.test(major);
      return {
        summary: isEnergy
          ? `你已有${major}基础，需在能源系统设计和碳管理方法论上继续深入`
          : `从${major}转向新能源方向需要补齐能源基础、电力电子和碳管理知识`,
        skills: [
          { ...skillLevel(isEnergy ? 3 : 1, 4, "core", {
            standard: "理解光伏/风电/储能系统的能量转换原理和核心设备组成",
            projects: ["为 1 个 10MW 光伏电站做发电量估算", "调研 1 个风光储一体化项目并输出技术报告"],
            resources: ["《新能源技术》王长贵", "中国可再生能源学会", "IRENA 国际可再生能源机构报告"],
          }), name: "能源系统原理", gap: "光伏/风电/储能的系统认知", suggestion: "学习电力系统、热力学和电化学基础" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握 DC/DC、DC/AC 变换器拓扑和工作原理，能进行基础设计",
            projects: ["用仿真软件设计 1 个单相逆变器", "搭建 1 个小型 MPPT 实验电路"],
            resources: ["《电力电子技术》王兆安", "MATLAB/Simulink 电力电子仿真教程", "TI 电源设计参考资料"],
          }), name: "电力电子与逆变器", gap: "新能源并网的核心", suggestion: "学习 DC/DC、DC/AC 变换器设计" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握碳核算方法学，能独立完成企业级碳盘查报告",
            projects: ["为 1 家模拟企业完成全年碳盘查并输出报告", "整理 3 个行业的碳排放因子清单"],
            resources: ["GHG Protocol 企业核算标准", "ISO 14064 系列标准", "生态环境部碳排放核算指南"],
          }), name: "碳管理与 ESG", gap: "碳核算和碳交易", suggestion: "学习 GHG Protocol、ISO 14064，做 1 份碳盘查报告" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解主流电池体系原理和 BMS 系统架构，能进行基础选型",
            projects: ["为 1 个储能场景做电池选型和容量配置", "调研 1 款 BMS 方案并输出技术对比"],
            resources: ["《锂离子电池基础与应用》", "BMS 厂商技术白皮书", "高工锂电/电池中国网"],
          }), name: "电池与储能技术", gap: "锂电池/钠电池/液流电池", suggestion: "学习电化学储能原理和 BMS 系统" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解氢能产业链和燃料电池工作原理",
            projects: ["调研 1 个氢能示范项目并输出报告", "整理氢能产业链上下游关键企业清单"],
            resources: ["《氢能技术与应用》", "中国氢能联盟报告", "国际氢能委员会白皮书"],
          }), name: "氢能与燃料电池", gap: "未来能源方向", suggestion: "了解氢能产业链和燃料电池原理" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：能源基础`, duration: `${w*2} 周`, goal: "建立能源系统认知", tasks: ["学习电力系统和热力学", "学习光伏/风电原理", "学习电化学基础"] },
          { phase: `第 ${w*2+1}-${w*4} 周：电力电子 + 碳管理`, duration: `${w*2} 周`, goal: "掌握核心技术和碳管理", tasks: ["学习逆变器和电力电子", "学习 GHG Protocol 碳核算", "做 1 份企业碳盘查报告"] },
          { phase: `第 ${w*4+1}-${w*5} 周：行业项目`, duration: `${w} 周`, goal: "积累新能源行业经验", tasks: ["阅读 10 份新能源企业财报", "参与 1 个开源能源项目", "准备行业面试"] },
        ],
      };
    },
  },
  // 环境科学 / 环保工程师
  {
    id: "environment",
    title: "环境科学 / 环保工程师",
    brief: "守护生态环境的监测与治理专家",
    pitch: "适合关注可持续发展、愿意投身环保事业的人",
    match: ["环境", "环保", "环评", "生态", "可持续发展", "污染治理", "环境监测"],
    keywords: ["环境", "环保", "生态", "环评", "污染", "监测", "化学", "水处理", "大气", "土壤", "gis", "数据分析", "法规", "采样", "检测"],
    interests: ["research", "helping", "analysis"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isEnv = /环境|生态|化学|生物/.test(major);
      return {
        summary: isEnv
          ? `你已有${major}基础，需在环境监测技术、法规标准和工程实践上继续深入`
          : `从${major}转向环保方向需要补齐环境科学基础和法规体系`,
        skills: [
          { ...skillLevel(isEnv ? 3 : 1, 4, "core", {
            standard: "掌握水/气/固废三大介质治理原理，能进行基础工艺选型",
            projects: ["为 1 个小型污水处理场景设计工艺流程", "调研 1 个固废处理项目并输出技术报告"],
            resources: ["《环境工程学》蒋展鹏", "《水污染控制工程》高廷耀", "中国环保产业协会"],
          }), name: "环境科学与工程", gap: "水/气/固废治理原理", suggestion: "学习环境工程核心课程，掌握三大介质治理技术" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握环境监测标准方法，能进行采样、检测和数据分析",
            projects: ["用 Python 处理 1 年的水质监测数据并出报告", "完成 1 次完整的大气污染源采样方案设计"],
            resources: ["《环境监测》奚旦立", "国家环境监测总站分析方法标准", "Python 数据分析官方教程"],
          }), name: "环境监测与数据分析", gap: "采样、检测、数据解读", suggestion: "学习环境监测标准方法，用 Python 处理监测数据" },
          { ...skillLevel(1, 3, "core", {
            standard: "熟悉环评导则和排污许可制度，能配合完成环评报告书编制",
            projects: ["为 1 个建设项目编制环评报告表", "整理 1 份排污许可证申报材料清单"],
            resources: ["《环境影响评价技术导则》HJ 2.1", "《环境保护法》及配套法规", "生态环境部环评与排污许可监管平台"],
          }), name: "环评与法规", gap: "环保合规是工作底线", suggestion: "学习环评导则、排污许可制度、环保法规体系" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能使用 ArcGIS/QGIS 完成基础空间分析和专题图制作",
            projects: ["用 QGIS 做 1 个区域污染源空间分布图", "为 1 个环境评价项目完成生态保护范围叠加分析"],
            resources: ["ArcGIS 官方教程", "QGIS 用户手册", "B站 GIS 入门教程"],
          }), name: "GIS 与遥感", gap: "空间分析工具", suggestion: "学习 ArcGIS / QGIS，做 1 个环境空间分析项目" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "掌握 IPCC 方法学和碳足迹核算流程，能完成基础核算",
            projects: ["为 1 款产品做碳足迹核算并输出报告", "整理 1 个行业的温室气体排放因子清单"],
            resources: ["IPCC 国家温室气体清单指南", "ISO 14067 产品碳足迹标准", "中国产品碳足迹平台"],
          }), name: "碳核算与气候变化", gap: "与双碳战略结合", suggestion: "学习 IPCC 方法学和碳足迹核算" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：环境基础`, duration: `${w*2} 周`, goal: "建立环境科学框架", tasks: ["学习环境工程核心课程", "学习环境监测标准", "了解环保法规体系"] },
          { phase: `第 ${w*2+1}-${w*4} 周：技术与工具`, duration: `${w*2} 周`, goal: "掌握监测和分析工具", tasks: ["学习实验室检测方法", "用 Python 分析环境数据", "学习 GIS 基础"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "积累工程经验", tasks: ["参与 1 个环评或治理项目", "撰写技术报告", "准备环保工程师考试"] },
        ],
      };
    },
  },
  // 供应链 / 物流管理
  {
    id: "supply-chain",
    title: "供应链 / 物流管理",
    brief: "让货物从产地高效流转到消费者手中",
    pitch: "适合喜欢优化流程、关注全局效率的人",
    match: ["供应链", "物流", "采购", "仓储", "运输", "计划", "物控", "scm"],
    keywords: ["供应链", "物流", "采购", "仓储", "erp", "sap", "计划", "库存", "运输", "报关", "数据分析", "excel", "wms", "tms", "谈判", "成本"],
    interests: ["business", "analysis", "tech"],
    preferences: ["analytical", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向供应链方向需要建立计划、采购、物流、库存四大模块的系统认知",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "掌握 S&OP 和需求预测方法，能独立完成主生产计划编制",
            projects: ["用 Excel 为 1 个 SKU 做 12 周需求预测", "为 1 家模拟企业编制完整的 S&OP 计划"],
            resources: ["《供应链管理：战略、规划与运营》Sunil Chopra", "CPIM ASCM 学习资料", "APICS 供应链字典"],
          }), name: "供应链计划", gap: "需求预测和主生产计划", suggestion: "学习 S&OP 流程，用 Excel 做 3 个需求预测模型" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握采购全流程和供应商评估方法，能进行基础成本分析",
            projects: ["为 1 类物料做供应商评估矩阵并输出报告", "模拟 1 次采购谈判并整理谈判策略"],
            resources: ["《采购与供应链管理》肯尼斯·莱桑斯", "CIPS 采购认证教材", "中国采购与供应链网"],
          }), name: "采购与供应商管理", gap: "成本控制和风险管理", suggestion: "学习采购流程，做供应商评估矩阵" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解仓配网络设计和 WMS/TMS 系统原理，能进行基础物流方案设计",
            projects: ["为 1 家电商设计区域仓配网络方案", "梳理 1 个 WMS 系统的核心业务流程"],
            resources: ["《物流与供应链管理》马丁·克里斯托弗", "中国物流与采购联合会", "物流时代周刊"],
          }), name: "物流与仓储", gap: "仓配一体的效率优化", suggestion: "学习 WMS/TMS 系统，了解配送网络设计" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能独立操作主流 ERP 系统的 MM/SD 模块完成基础业务流程",
            projects: ["在 SAP 系统中走通 1 笔采购到付款全流程", "在 ERP 中配置 1 类物料主数据并跑通库存周转"],
            resources: ["SAP Learning Hub 官方教程", "SAP MM/SD 模块操作手册", "用友/金蝶官方培训"],
          }), name: "ERP 系统", gap: "SAP / Oracle / 用友", suggestion: "学习 SAP MM/SD 模块基础操作" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能用 SQL 和 Excel 进行库存周转分析和成本优化",
            projects: ["用 SQL 分析 1 个仓库的库存周转率并提优化建议", "用 Excel 做 1 个 ABC 分类和安全库存模型"],
            resources: ["SQL 必知必会 Ben Forta", "《数据分析思维》", "LeetCode SQL 练习"],
          }), name: "数据分析", gap: "库存优化和成本分析", suggestion: "学习 SQL 和库存周转率分析" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：供应链基础`, duration: `${w*2} 周`, goal: "建立端到端供应链认知", tasks: ["阅读《供应链管理》", "学习 S&OP 和需求预测", "了解采购、物流、库存三大模块"] },
          { phase: `第 ${w*2+1}-${w*4} 周：系统与工具`, duration: `${w*2} 周`, goal: "掌握 ERP 和数据分析", tasks: ["学习 SAP/用友基础", "用 Excel 做库存分析", "学习供应链 KPI 体系"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实战`, duration: `${w} 周`, goal: "解决真实供应链问题", tasks: ["优化 1 个模拟供应链案例", "做成本节约方案", "准备面试"] },
        ],
      };
    },
  },
  // 心理学 / 心理咨询师
  {
    id: "psychologist",
    title: "心理学 / 心理咨询师",
    brief: "用专业知识帮助人们理解自己和改善心理状态",
    pitch: "适合共情能力强、愿意倾听和陪伴他人的人",
    match: ["心理", "心理咨询", "疗愈", "心理健康", "社工", "临床心理", "心理学"],
    keywords: ["心理", "咨询", "疗愈", "倾听", "沟通", "测评", "认知", "行为", "情绪", "精神科", "社工", "心理健康", "催眠", "沙盘", "家庭治疗"],
    interests: ["people", "communication", "helping"],
    preferences: ["helping", "communication"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isPsy = /心理|社工|教育/.test(major);
      return {
        summary: isPsy
          ? `你已有${major}基础，需在咨询技术、个案督导和职业伦理上继续精进`
          : `从${major}转向心理咨询需要系统学习心理学理论和咨询技术`,
        skills: [
          { ...skillLevel(isPsy ? 3 : 1, 4, "core", {
            standard: "能系统掌握认知、行为、精神分析、人本等主要流派的核心理论",
            projects: [
              "阅读 10 本心理学经典著作并做读书笔记",
              "整理四大流派理论对比图谱",
              "针对一个心理现象做多流派理论分析",
            ],
            resources: ["《心理学与生活》津巴多", "《心理咨询与治疗的理论及实践》", "中国大学 MOOC 心理学课程", "简心理 jiandanxinli.com"],
          }), name: "心理学理论", gap: "认知/行为/精神分析/人本", suggestion: "系统学习四大流派理论，阅读 10 本经典教材" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成一次完整心理咨询流程，运用倾听、共情、提问等基本技术",
            projects: [
              "参加 1 次咨询技术面授培训",
              "做 20 次模拟咨询并录音复盘",
              "整理 1 份咨询技术案例集",
            ],
            resources: ["《助人技术》Hill", "中国心理学会临床心理学注册系统", "壹心理咨询课程", "简单心理 Uni"],
          }), name: "咨询技术", gap: "倾听、共情、提问、反馈", suggestion: "参加咨询技术培训，做 20 次模拟咨询" },
          { ...skillLevel(1, 3, "core", {
            standard: "能正确使用和解读常用心理测评工具",
            projects: [
              "学习 MMPI、SCL-90、SDS、SAS 等量表使用",
              "为 3 位来访者做完整测评并出报告",
              "对比分析 3 种同类量表",
            ],
            resources: ["《心理测量学》", "中国心理测评网", "心理测验工具手册", "北森测评"],
          }), name: "心理测评", gap: "评估工具的使用和解读", suggestion: "学习 MMPI、SCL-90、MBTI 等常用量表" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能系统管理个案并定期接受专业督导",
            projects: [
              "整理 5 份个案 Conceptualization 报告",
              "寻找 1 位督导老师定期接受督导",
              "参加 1 次个案督导小组",
            ],
            resources: ["《心理咨询的个案概念化》", "中国心理学会督导系统", "简单心理督导项目"],
          }), name: "个案管理与督导", gap: "持续专业成长", suggestion: "寻找督导老师，定期接受个案督导" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能设计和带领一次完整的团体辅导活动",
            projects: [
              "设计一份 8 次团体辅导方案",
              "带领 1 次团体辅导并复盘",
              "观摩 3 场团体辅导录像",
            ],
            resources: ["《团体心理咨询》", "亚隆团体治疗书籍", "中国团体心理辅导网"],
          }), name: "团体辅导", gap: "学校/企业场景常用", suggestion: "学习团体动力学，带领 1 次团体辅导" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：理论基础`, duration: `${w*2} 周`, goal: "建立心理学知识体系", tasks: ["学习普通/发展/社会心理学", "阅读 5 本咨询经典", "学习咨询伦理"] },
          { phase: `第 ${w*2+1}-${w*4} 周：咨询技术`, duration: `${w*2} 周`, goal: "掌握基本咨询技能", tasks: ["参加面授或线上咨询培训", "做 20 次模拟咨询", "学习心理测评工具"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累个案并准备认证", tasks: ["寻找实习或志愿者机会", "接受督导", "准备心理咨询师考试"] },
        ],
      };
    },
  },
  // 新媒体 / 内容创作者
  {
    id: "content-creator",
    title: "新媒体 / 内容创作者",
    brief: "用文字、视频和创意构建个人影响力",
    pitch: "适合爱表达、有观点、愿意持续输出的人",
    match: ["新媒体", "自媒体", "短视频", "up主", "博主", "编剧", "文案", "公众号", "抖音", "b站"],
    keywords: ["新媒体", "短视频", "文案", "写作", "剪辑", "自媒体", "公众号", "编剧", "策划", "拍摄", "pr", "剪映", "ae", "脚本", "流量", "变现"],
    interests: ["creative", "content", "communication"],
    preferences: ["creative", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向新媒体方向需要建立内容创作能力、平台运营思维和商业变现认知",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成选题、脚本和文案，稳定输出符合平台调性的优质内容",
            projects: ["建立 30 个选题的素材库并产出 10 篇成稿", "为同一选题撰写 3 种不同风格文案并对比数据"],
            resources: ["《爆款文案》关健明", "《故事经济学》罗伯特·麦基", "新榜/卡思数据热门榜单", "B站 半佛仙人等头部账号拆解"],
          }), name: "内容创作", gap: "选题、脚本、文案、故事", suggestion: "每周输出 3 篇内容，建立选题库" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成拍摄、剪辑和包装，产出达到平台发布标准的短视频",
            projects: ["完成 10 条不同类型的短视频并发布", "为 1 个完整视频制作片头片尾和字幕包装"],
            resources: ["剪映官方教程 jianying.com", "Adobe Premiere 官方教程", "B站 影视飓风/老板联播拆解", "新片场学院剪辑课"],
          }), name: "视频制作", gap: "拍摄、剪辑、包装", suggestion: "学习 Premiere / 剪映，完成 10 条短视频" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解主流平台推荐算法逻辑，能基于数据复盘优化内容和发布策略",
            projects: ["深度研究 2 个平台规则并输出运营手册", "对 30 条内容数据复盘并产出优化报告"],
            resources: ["巨量算数 trendinsight.oceanengine.com", "蝉妈妈/新榜数据平台", "抖音/B站创作者学院官方课程", "运营研究社平台运营专题"],
          }), name: "平台运营", gap: "算法、推荐、流量", suggestion: "深度研究 2 个平台规则，做数据分析" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能清晰定义个人内容定位与差异化，建立统一视觉风格和长期输出节奏",
            projects: ["完成个人账号定位梳理并输出品牌手册", "设计统一视觉模板并应用于 10 条内容"],
            resources: ["《定位》杰克·特劳特", "《个人品牌》刘轼塬", "Canva 设计模板库", "小红书/抖音头部账号定位拆解"],
          }), name: "个人品牌", gap: "定位、差异化、长期主义", suggestion: "确定内容定位，建立统一视觉风格" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解广告、电商、知识付费等主流变现路径，能制定初步商业化方案",
            projects: ["为个人账号设计 1 套商业化路径并尝试落地", "对接 1 次品牌合作或开通 1 个变现渠道"],
            resources: ["《新媒体变现实战》粥左罗", "星图/花火平台官方说明", "知识星球/小报童运营指南", "克劳锐 MCN 行业报告"],
          }), name: "商业变现", gap: "广告、电商、知识付费", suggestion: "了解 MCN 模式和品牌合作流程" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：定位与平台`, duration: `${w} 周`, goal: "确定内容方向", tasks: ["研究 5 个对标账号", "确定自己的内容定位", "注册并优化各平台账号"] },
          { phase: `第 ${w+1}-${w*3} 周：内容实战`, duration: `${w*2} 周`, goal: "建立输出节奏", tasks: ["每周产出 3 条内容", "学习拍摄和剪辑", "分析数据迭代优化"] },
          { phase: `第 ${w*3+1}-${w*5} 周：增长与变现`, duration: `${w*2} 周`, goal: "实现粉丝增长或商业化", tasks: ["策划 1 个爆款选题", "尝试品牌合作或知识付费", "整理作品集"] },
        ],
      };
    },
  },
  // 翻译 / 本地化专家
  {
    id: "translator",
    title: "翻译 / 本地化专家",
    brief: "跨语言沟通与文化交流的专业桥梁",
    pitch: "适合语言敏感度高、对文化差异有洞察力的人",
    match: ["翻译", "本地化", "口译", "笔译", "同传", "语言", "外语", "catti", "字幕", "编译"],
    keywords: ["翻译", "英语", "日语", "法语", "德语", "catti", "口译", "笔译", "本地化", "字幕", "审校", "术语", "trados", "memoQ", "跨文化", "语言学"],
    interests: ["communication", "content", "creative"],
    preferences: ["independent", "analytical"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isLang = /英语|外语|翻译|语言学/.test(major);
      return {
        summary: isLang
          ? `你已有${major}基础，需在专业领域翻译、本地化技术和 CAT 工具上继续深入`
          : `从${major}转向翻译方向需要建立扎实的语言能力和领域知识`,
        skills: [
          { ...skillLevel(isLang ? 3 : 1, 4, "core", {
            standard: "源语和目的语均达到专业水准，能准确传达语义、语体和文化内涵",
            projects: ["每天精读 1 篇外刊并完成对照翻译，积累 30 篇", "建立 500 条以上术语库并持续维护"],
            resources: ["中国日报双语版 chinadaily.com.cn", "纽约时报/经济学人英文原版", "《非文学翻译理论与实践》李长栓", "Linguee 在线双语例句库"],
          }), name: "双语能力", gap: "源语和目的语都要精通", suggestion: "每天精读外刊并做翻译练习，积累术语库" },
          { ...skillLevel(1, 4, "core", {
            standard: "能熟练使用 Trados/memoQ 完成翻译项目，掌握翻译记忆库和术语库管理",
            projects: ["用 Trados 完成 3 个翻译项目并建立翻译记忆库", "搭建个人术语库并应用到 1 万字项目"],
            resources: ["Trados 官方文档 docs.rws.com", "memoQ 官方教程 kilgray.com", "ProZ 译者社区论坛", "B站 Trados 中文教程"],
          }), name: "CAT 工具", gap: "Trados / memoQ 是行业标准", suggestion: "掌握主流 CAT 工具，建立翻译记忆库" },
          { ...skillLevel(1, 3, "core", {
            standard: "在所选垂直领域具备专业知识，能胜任该领域的专业翻译并准确使用术语",
            projects: ["选择法律/医学/技术/金融之一，完成 5 万字领域翻译实践", "整理该领域 200 条核心术语表"],
            resources: ["各领域专业教材（如《法律英语》何家弘）", "中国知网领域文献双语摘要", "TAUS 行业翻译数据", "ProZ 术语问答社区"],
          }), name: "领域专精", gap: "法律/医学/技术/金融", suggestion: "选择 1 个垂直领域深入学习" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解软件/网站/游戏本地化全流程，能处理资源文件并参与本地化测试",
            projects: ["完成 1 个开源软件或网站的本地化项目", "用 po/json 资源文件做 1 次本地化测试演练"],
            resources: ["《软件本地化》崔启亮", "W3C 国际化指南 w3.org/International", "Mozilla 本地化社区", " Localization World 大会资料"],
          }), name: "本地化工程", gap: "软件/网站/游戏的本地化流程", suggestion: "学习 HTML/XML 基础，了解本地化测试" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解神经机器翻译原理，能高效完成译后编辑并控制质量与效率平衡",
            projects: ["用 DeepL/Google 翻译输出并做 1 万字译后编辑", "对比 3 种 MT 引擎在特定领域的输出质量"],
            resources: ["TAUS MTPE 培训资料", "《机器翻译译后编辑》崔启亮", "DeepL/Google Translate 官方文档", "亚洲机器翻译协会 AAMT"],
          }), name: "MTPE", gap: "机器翻译译后编辑", suggestion: "了解神经机器翻译原理，练习译后编辑" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：语言基础`, duration: `${w*2} 周`, goal: "夯实双语能力", tasks: ["每天精读 1 篇外刊", "做 10 篇不同体裁翻译", "积累术语库"] },
          { phase: `第 ${w*2+1}-${w*4} 周：工具与专精`, duration: `${w*2} 周`, goal: "掌握 CAT 和领域知识", tasks: ["学习 Trados/memoQ", "选择 1 个领域深入", "参加 CATTI 备考"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累实战经验和证书", tasks: ["接 3 个真实翻译项目", "考 CATTI 证书", "建立个人翻译档案"] },
        ],
      };
    },
  },
  // 食品科学 / 营养师
  {
    id: "food-science",
    title: "食品科学 / 营养师",
    brief: "从实验室到餐桌的食品研发与健康指导",
    pitch: "适合关注饮食健康、喜欢动手实验的人",
    match: ["食品", "营养", "食品安全", "检测", "农学", "食品科学", "烘焙", "烹饪", "质检"],
    keywords: ["食品", "营养", "食品安全", "检测", "化学", "生物", "微生物", "感官", "烘焙", "烹饪", "农学", "食品工程", "haccp", "iso", "标签", "配方"],
    interests: ["research", "helping", "build"],
    preferences: ["analytical", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isFood = /食品|营养|农|生物|化学/.test(major);
      return {
        summary: isFood
          ? `你已有${major}基础，需在食品工艺、营养评估和法规标准上继续深入`
          : `从${major}转向食品/营养方向需要补齐食品科学和营养学基础`,
        skills: [
          { ...skillLevel(isFood ? 3 : 1, 4, "core", {
            standard: "掌握食品化学、微生物和工艺原理，能独立完成基础配方设计与工艺评估",
            projects: ["做 5 个食品配方实验并记录工艺参数", "为 1 款产品从原料到包装设计完整工艺方案"],
            resources: ["《食品化学》阚建全", "《食品工艺学》夏文水", "中国食品科学技术学会期刊", "Food Technology 杂志"],
          }), name: "食品科学与工艺", gap: "加工、保藏、配方设计", suggestion: "学习食品化学和工艺学，做 5 个配方实验" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握各类营养素功能和膳食搭配原则，能独立完成膳食调查和营养评估",
            projects: ["为 3 类人群设计一周膳食方案并评估营养达标率", "完成 1 份 50 人样本的膳食调查报告"],
            resources: ["《中国居民膳食指南》中国营养学会", "《营养与食品卫生学》孙长颢", "中国食物成分表", "国家卫健委营养健康指南"],
          }), name: "营养学与膳食评估", gap: "营养素和膳食搭配", suggestion: "学习临床营养和公共营养，做膳食调查" },
          { ...skillLevel(1, 3, "core", {
            standard: "熟悉 HACCP 体系和食品标签法规，能依据国标完成食品安全评估",
            projects: ["为 1 款产品设计 HACCP 体系并输出关键控制点文档", "按 GB 7718 标准完成 3 款产品标签设计"],
            resources: ["《食品安全法》及实施条例", "GB 7718/GB 28050 标准全文", "国家食品安全风险评估中心资料", "HACCP 体系官方教程"],
          }), name: "食品安全与法规", gap: "HACCP、标签、标准", suggestion: "学习食品安全法规和检测标准" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "掌握感官评价常用方法，能独立组织品评并分析数据得出结论",
            projects: ["组织 3 次三角检验品评并输出分析报告", "为 1 款产品建立感官评价描述词轮"],
            resources: ["《食品感官评价原理与技术》张水华", "ISO 13299 感官分析标准", "中国食品科学技术学会感官评价分会", "Compusense 感官软件教程"],
          }), name: "感官评价", gap: "食品研发的关键环节", suggestion: "学习感官评价方法，组织 3 次品评" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "通过注册营养师或公共营养师考试，具备持证执业的基础能力",
            projects: ["完成注册营养师考试历年真题 5 套", "整理 1 份备考知识图谱并系统复习"],
            resources: ["中国营养学会注册营养师考试大纲", "《注册营养师考试指南》", "中国大学 MOOC 营养学公开课", "营养师备考社群"],
          }), name: "注册营养师", gap: "行业权威认证", suggestion: "备考注册营养师或公共营养师" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：食品与营养基础`, duration: `${w*2} 周`, goal: "建立食品科学框架", tasks: ["学习食品化学和微生物学", "学习营养学基础", "了解食品安全法规"] },
          { phase: `第 ${w*2+1}-${w*4} 周：工艺与评估`, duration: `${w*2} 周`, goal: "掌握工艺和评估技能", tasks: ["做 5 个食品配方实验", "学习膳食调查和评估", "学习感官评价"] },
          { phase: `第 ${w*4+1}-${w*5} 周：认证与实践`, duration: `${w} 周`, goal: "获取认证并积累经验", tasks: ["备考注册营养师", "参与食品企业实习", "准备面试"] },
        ],
      };
    },
  },
  // 公务员 / 公共管理
  {
    id: "civil-servant",
    title: "公务员 / 公共管理",
    brief: "服务公共利益的政策执行与管理岗位",
    pitch: "适合追求稳定、有公共服务意识的人",
    match: ["公务员", "考公", "事业单位", "公共管理", "行政", "政策", "体制内", "选调生", "国考", "省考"],
    keywords: ["公务员", "行政", "政策", "公文", "申论", "行测", "体制内", "公共管理", "法规", "社会治理", "基层", "党建", "组织", "协调", "写作"],
    interests: ["people", "communication", "helping"],
    preferences: ["helping", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向公务员/公共管理方向需要建立行测能力、申论写作和公共政策理解",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "掌握行测五大模块解题技巧，能在限时内达到目标岗位进面分数线",
            projects: ["完成 5 套全真模考并达到目标分数", "整理各模块错题本并形成解题模板"],
            resources: ["粉笔/华图/中公行测教材", "粉笔 APP 题库", "学习强国常识模块", "QZZN 论坛备考经验"],
          }), name: "行政职业能力测验", gap: "数量/言语/判断/资料/常识", suggestion: "每天刷 50 道题，系统学习各模块技巧" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立撰写符合规范的申论文章，准确理解政策并结构化表达观点",
            projects: ["每周完成 2 篇申论并对照范文修改", "精读 10 篇政府工作报告并提取写作素材"],
            resources: ["《申论》华图/中公教材", "《半月谈》申论素材库", "人民日报评论员文章", "学习强国政策解读"],
          }), name: "申论写作", gap: "政策理解 + 公文表达", suggestion: "每周写 2 篇申论，精读 10 篇政府报告" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解公共政策制定与执行逻辑，能结合理论分析热点政策案例",
            projects: ["分析 5 个热点政策案例并输出研究报告", "撰写 1 份政策建议书模拟稿"],
            resources: ["《公共管理学》陈振明", "《公共政策分析》陈庆云", "中国政策文件库 gov.cn", "《中国行政管理》期刊"],
          }), name: "公共政策分析", gap: "理解政策制定逻辑", suggestion: "学习公共管理学，分析 5 个热点政策案例" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能按党政机关公文格式规范撰写通知、报告、请示、函等常用公文",
            projects: ["按 GB/T 9704 标准撰写 10 篇不同类型公文", "整理 1 份公文写作模板库"],
            resources: ["《党政机关公文处理工作条例》", "GB/T 9704 公文格式标准", "《公文写作大全》王群", "学习强国公文写作专题"],
          }), name: "公文写作", gap: "通知/报告/请示/函", suggestion: "学习公文格式，写 10 篇标准公文" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能在结构化面试和无领导小组讨论中清晰表达观点、把控节奏",
            projects: ["完成 20 次模拟面试并录音复盘", "参加 1 次无领导小组讨论演练"],
            resources: ["《公务员面试通关宝典》华图", "粉笔 APP 面试课程", "B站 公考面试真题讲解", "QZZN 面试经验帖"],
          }), name: "面试表达", gap: "结构化/无领导小组", suggestion: "模拟面试 20 次，录音改进" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：行测基础`, duration: `${w*2} 周`, goal: "系统学习行测五大模块", tasks: ["学习各模块理论", "每天刷 50 题", "整理错题本"] },
          { phase: `第 ${w*2+1}-${w*4} 周：申论 + 政策`, duration: `${w*2} 周`, goal: "提升写作和政策理解", tasks: ["每周写 2 篇申论", "精读政府工作报告", "学习公共管理学"] },
          { phase: `第 ${w*4+1}-${w*5} 周：冲刺与面试`, duration: `${w} 周`, goal: "模考和面试准备", tasks: ["每周 1 次全真模考", "模拟面试", "报名目标岗位"] },
        ],
      };
    },
  },
  // 电气工程师
  {
    id: "electrical-engineer",
    title: "电气工程师",
    brief: "从发电输配电到自动化控制的电力系统设计",
    pitch: "适合对电力系统和自动化控制有兴趣的人",
    match: ["电气", "电力", "电网", "电机", "变压器", "输配电", "继电保护", "电力系统"],
    keywords: ["电气", "电力", "电机", "变压器", "plc", "matlab", "电路", "模电", "数电", "电力电子", "继电保护", "供配电", "simulink", "etap", "cad", "控制", "自动化"],
    interests: ["tech", "build", "research"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isElec = /电气|电力|自动化|电子/.test(major);
      return {
        summary: isElec
          ? `你已有${major}基础，需在电力系统分析、继电保护和智能电网技术上继续深入`
          : `从${major}转向电气工程需要补齐电路、电机学和电力电子基础`,
        skills: [
          { ...skillLevel(isElec ? 3 : 1, 4, "core", {
            standard: "系统掌握电路原理、电机学和电力系统分析，能完成基础工程计算",
            projects: ["完成 10 道电力系统计算题并形成解题手册", "为 1 个简单电力网络做潮流分析"],
            resources: ["《电路原理》邱关源", "《电机学》汤蕴璆", "《电力系统分析》何仰赞", "中国大学 MOOC 电气工程公开课"],
          }), name: "电路与电机学", gap: "电气工程的理论根基", suggestion: "系统学习电路原理、电机学、电力系统分析" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握 DC/DC、DC/AC、PWM 控制技术，能分析和设计基本变换器电路",
            projects: ["设计 1 个 Buck/Boost 变换器并仿真验证", "搭建 1 个单相逆变电路并调试 PWM 控制"],
            resources: ["《电力电子技术》王兆安", "MATLAB Simulink 电力电子示例", "TI/Infineon 应用手册", "B站 电力电子技术课程"],
          }), name: "电力电子与变换器", gap: "新能源并网和驱动的核心", suggestion: "学习 DC/DC、DC/AC、PWM 控制技术" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握继电保护基本原理，理解 SCADA 系统在电网自动化中的作用",
            projects: ["为 1 条线路设计继电保护方案并整定参数", "搭建 1 个简易 SCADA 监控演示系统"],
            resources: ["《电力系统继电保护》张保会", "《电力系统自动化》教材", "国家电网技术标准", "B站 继电保护原理课程"],
          }), name: "继电保护与自动化", gap: "电网安全运行的保障", suggestion: "学习继电保护原理和 SCADA 系统" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能使用 MATLAB/Simulink 或 ETAP 搭建电力系统仿真模型并分析结果",
            projects: ["用 Simulink 搭建 3 个电力系统仿真模型", "用 ETAP 完成 1 个简单配电网潮流计算"],
            resources: ["MATLAB Simulink 官方文档", "ETAP 用户手册", "MathWorks 电力系统示例库", "B站 Simulink 电力系统教程"],
          }), name: "电力系统仿真", gap: "MATLAB/Simulink / ETAP", suggestion: "用 Simulink 搭建 3 个电力系统仿真模型" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解分布式能源、微电网和能源管理系统的发展趋势与基础架构",
            projects: ["调研 1 个微电网示范项目并输出分析报告", "为 1 个园区设计分布式能源接入方案"],
            resources: ["《智能电网》刘振亚", "IEEE Smart Grid 技术文献", "国家电网智能电网白皮书", "《电力系统自动化》期刊"],
          }), name: "智能电网", gap: "能源互联网趋势", suggestion: "了解分布式能源、微电网和能源管理系统" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：电气基础`, duration: `${w*2} 周`, goal: "建立电气工程核心认知", tasks: ["学习电路原理和电机学", "学习电力系统分析", "做 10 道电力系统计算题"] },
          { phase: `第 ${w*2+1}-${w*4} 周：电力电子与保护`, duration: `${w*2} 周`, goal: "掌握电力电子和保护技术", tasks: ["学习电力电子变换器", "学习继电保护原理", "用 Simulink 仿真"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "完成电气设计项目", tasks: ["设计 1 个供配电方案", "参加电气类竞赛", "准备注册电气工程师考试"] },
        ],
      };
    },
  },
  // 化学 / 材料工程师
  {
    id: "chemical-materials-engineer",
    title: "化学 / 材料工程师",
    brief: "从分子设计到材料性能优化的新材料研发",
    pitch: "适合喜欢做实验、关注物质本质和性能创新的人",
    match: ["化学", "材料", "化工", "高分子", "纳米", "电池材料", "催化", "冶金"],
    keywords: ["化学", "材料", "化工", "高分子", "纳米", "催化", "有机", "无机", "分析化学", "物理化学", "材料力学", "表征", "sem", "xrd", "光谱", "合成", "实验"],
    interests: ["research", "tech", "build"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isChem = /化学|材料|化工|冶金/.test(major);
      return {
        summary: isChem
          ? `你已有${major}基础，需在材料表征、工艺放大和工业应用上继续深入`
          : `从${major}转向化学/材料方向需要补齐化学基础和实验技能`,
        skills: [
          { ...skillLevel(isChem ? 3 : 1, 4, "core", {
            standard: "掌握材料结构与性能关系，能独立使用 XRD/SEM/光谱等表征手段分析材料",
            projects: ["完成 3 组样品的表征并撰写分析报告", "为 1 类材料整理结构-性能对应关系图谱"],
            resources: ["《材料科学与工程基础》顾宜", "《材料表征技术》左育民", "中国大学 MOOC 材料科学公开课", "B站 SEM/XRD 操作教程"],
          }), name: "材料科学与表征", gap: "结构决定性能", suggestion: "学习 XRD / SEM / TEM / 光谱等表征手段" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握有机/无机合成基础，理解反应工程和工艺放大原理",
            projects: ["完成 3 个合成实验并记录工艺参数", "为 1 个反应设计从实验室到中试的放大方案"],
            resources: ["《有机化学》邢其毅", "《化学反应工程》陈甘棠", "《化工工艺学》米镇涛", "Reaxys 数据库"],
          }), name: "化学合成与工艺", gap: "从实验室到工厂", suggestion: "学习有机/无机合成，了解反应工程和放大" },
          { ...skillLevel(1, 3, "core", {
            standard: "能使用 VASP/Materials Studio/LAMMPS 完成基础材料计算并解读结果",
            projects: ["完成 3 个材料计算模拟任务", "用 DFT 计算 1 个体系的能带和态密度"],
            resources: ["VASP 官方手册 vasp.at", "Materials Studio 官方教程", "LAMMPS 官方文档 lammps.org", "计算材料学论坛"],
          }), name: "计算材料学", gap: "材料设计的新范式", suggestion: "学习 VASP / Materials Studio / LAMMPS 基础" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能熟练使用 Origin 和 Python 处理实验数据并绘制出版级图表",
            projects: ["用 Python 处理 3 组实验数据并绘制图表", "用 Origin 制作 1 套符合期刊要求的图组"],
            resources: ["Origin 官方教程 originlab.com", "Python Matplotlib 官方文档", "B站 Origin 数据绘图教程", "《科技论文绘图与数据分析》"],
          }), name: "数据分析与绘图", gap: "Origin / Python 处理实验数据", suggestion: "用 Python 处理 3 组实验数据并绘图" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解锂电池/氢能/光伏材料的前沿进展，能阅读并理解领域顶刊论文",
            projects: ["阅读 10 篇新能源材料顶刊论文并输出综述", "调研 1 个新能源材料方向的技术路线"],
            resources: ["《锂离子电池基础与应用》郭玉国", "Advanced Materials/Nature Energy 期刊", "Materials Project 数据库", "中国材料网行业报告"],
          }), name: "新能源材料", gap: "锂电池 / 氢能 / 光伏材料", suggestion: "阅读 10 篇新能源材料顶刊论文" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：化学与材料基础`, duration: `${w*2} 周`, goal: "建立材料科学框架", tasks: ["学习材料科学基础", "学习分析化学和表征技术", "了解材料分类和性能指标"] },
          { phase: `第 ${w*2+1}-${w*4} 周：合成与计算`, duration: `${w*2} 周`, goal: "掌握合成和计算工具", tasks: ["学习化学合成实验", "学习 Materials Studio 基础", "做 3 个模拟计算"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "完成材料研发项目", tasks: ["设计 1 个材料改进方案", "参与实验室项目", "准备面试"] },
        ],
      };
    },
  },
  // 科研人员 / 科学家
  {
    id: "scientist",
    title: "科研人员 / 科学家",
    brief: "在学术前沿探索未知、产出原创知识",
    pitch: "适合好奇心强、能坐冷板凳、热爱真理的人",
    match: ["科研", "科学家", "研究员", "学术", "博士", "博士后", "实验室", "基础研究"],
    keywords: ["科研", "论文", "文献", "实验", "数据", "统计", "学术", "sci", "基金", "课题", "综述", "假设", "验证", "建模", "python", "r", "matlab"],
    interests: ["research", "tech", "analysis"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "走向科研道路需要建立扎实的学科基础、科研方法论和学术写作能力",
        skills: [
          { ...skillLevel(2, 4, "core", {
            standard: "建立所研究方向的知识体系，能精读核心文献并定位研究空白",
            projects: ["精读 50 篇核心文献并输出综述", "整理 1 份研究领域知识图谱"],
            resources: ["学科经典教材（如《分子生物学》阎隆飞）", "Web of Science 文献数据库", "中国知网 CNKI", "Connected Papers 文献关系可视化"],
          }), name: "学科专业知识", gap: "科研的根基", suggestion: "精读学科经典教材和 50 篇核心文献" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握实验设计、统计推断和建模方法，能独立设计并实施研究方案",
            projects: ["设计 1 个完整实验方案并实施", "用统计方法分析 1 组研究数据并得出结论"],
            resources: ["《科学研究的方法》张湘洛", "《统计学习方法》李航", "Coursera 研究方法公开课", "SPSS/R 统计软件教程"],
          }), name: "科研方法论", gap: "设计实验/调查/模型", suggestion: "学习实验设计、统计推断、建模方法" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立撰写符合期刊规范的学术论文，熟练使用 LaTeX 排版",
            projects: ["模仿写作 3 篇论文初稿", "为 1 项研究完成完整论文并投稿"],
            resources: ["《如何撰写和发表科技论文》罗伯特·戴", "Overleaf LaTeX 在线编辑器", "学术志/投必得写作公众号", "Nature/Science 写作专栏"],
          }), name: "学术写作", gap: "论文是科研的产出", suggestion: "学习 LaTeX，模仿写作 3 篇论文初稿" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "精通 Zotero/EndNote 进行文献管理，能高效追踪和分类领域前沿",
            projects: ["建立 200+ 篇文献的分类库", "配置文献自动抓取与标签体系"],
            resources: ["Zotero 官方文档 zotero.org", "EndNote 官方教程", "B站 Zotero 中文教程", "科研者之家工具集"],
          }), name: "文献管理", gap: "高效追踪前沿", suggestion: "精通 Zotero / EndNote，建立文献库" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能制作规范的学术 PPT 并进行口头/海报报告，具备基础合作能力",
            projects: ["在学术会议上做 1 次口头报告", "制作 1 份学术海报并参加展览"],
            resources: ["《TED 演讲的力量》克里斯·安德森", "学术 PPT 模板（如 SlidesCarnival）", "中国学术会议在线", "ResearchGate 学术社区"],
          }), name: "学术交流", gap: "会议报告和合作", suggestion: "参加学术会议，做 1 次口头报告" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解 NSFC/省市基金申请书结构，能撰写基础的项目申请文档",
            projects: ["撰写 1 份 NSFC 青年基金申请书初稿", "拆解 3 份中标的基金申请书结构"],
            resources: ["国家自然科学基金委官网 nsfc.gov.cn", "《基金申请书写作指导》", "LetPub 基金写作专栏", "科教头条基金中标案例"],
          }), name: "基金申请", gap: "独立科研的门槛", suggestion: "学习 NSFC / 省市基金申请写作" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：学科深耕`, duration: `${w*2} 周`, goal: "建立学科知识图谱", tasks: ["精读 3 本学科经典", "阅读 30 篇核心文献", "整理研究领域时间线"] },
          { phase: `第 ${w*2+1}-${w*4} 周：科研训练`, duration: `${w*2} 周`, goal: "掌握科研全流程", tasks: ["提出研究问题并设计实验", "收集和分析数据", "撰写 1 篇学术论文初稿"] },
          { phase: `第 ${w*4+1}-${w*5} 周：学术输出`, duration: `${w} 周`, goal: "发表或投稿论文", tasks: ["修改论文并投稿", "准备学术报告", "联系导师和合作者"] },
        ],
      };
    },
  },
  // 记者 / 编辑 / 传媒
  {
    id: "journalist",
    title: "记者 / 编辑 / 传媒",
    brief: "用文字、影像和声音记录时代、传递真相",
    pitch: "适合好奇心强、关注社会、善于讲故事的人",
    match: ["记者", "编辑", "新闻", "传媒", "广播", "电视", "出版", "编导", "播音", "主持"],
    keywords: ["新闻", "记者", "编辑", "写作", "采访", "传媒", "出版", "编导", "播音", "文案", "深度报道", "评论", "摄影", "摄像", "pr", "ae", "字幕", "新媒体"],
    interests: ["communication", "content", "creative"],
    preferences: ["creative", "communication"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isMedia = /新闻|传媒|播音|编导|广告|中文/.test(major);
      return {
        summary: isMedia
          ? `你已有${major}基础，需在深度报道、全媒体技能和选题策划上继续精进`
          : `从${major}转向传媒方向需要建立新闻素养、采编能力和全媒体技能`,
        skills: [
          { ...skillLevel(isMedia ? 3 : 1, 4, "core", {
            standard: "能独立完成新闻采写，熟练运用倒金字塔等结构产出符合规范的稿件",
            projects: ["每天写 1 篇消息或评论，积累 30 篇作品", "完成 3 次真实人物采访并成稿"],
            resources: ["《新闻写作教程》刘明华", "《新闻的十大基本原则》比尔·科瓦奇", "人民日报/新华社优秀作品库", "深度训练营公众号"],
          }), name: "新闻采写", gap: "新闻基本功", suggestion: "每天写 1 篇消息或评论，练习倒金字塔结构" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成选题策划，做好背景调研和采访提纲并评估可行性",
            projects: ["每周策划 2 个选题并输出完整策划案", "为 1 个深度选题完成背景调研和采访提纲"],
            resources: ["《新闻报道与写作》门彻", "《调查性报道》威廉·盖斯特", "深度训练营选题案例", "新榜/刺猬公社热点分析"],
          }), name: "选题与策划", gap: "好选题是成功的一半", suggestion: "每周策划 2 个选题，做背景调研和采访提纲" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立完成视频、音频、图文等多媒体内容制作并达到发布标准",
            projects: ["产出 5 条多媒体新闻作品", "为 1 个专题制作视频+图文+音频多形态内容"],
            resources: ["Adobe Premiere/剪映官方教程", "Audacity 音频编辑教程", "新片场学院传媒课程", "B站 新闻摄影摄像教程"],
          }), name: "多媒体制作", gap: "视频/音频/图文", suggestion: "学习 Premiere / 剪映 / 音频剪辑，产出 5 条多媒体内容" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能用 Python/Excel 进行数据挖掘和可视化，产出数据新闻作品",
            projects: ["用 Python 抓取并分析 1 组公开数据", "完成 1 篇数据新闻作品并可视化呈现"],
            resources: ["Python 数据分析官方文档", "《数据新闻手册》", "Tableau 公共教程", "澎湃新闻美数课栏目"],
          }), name: "数据分析", gap: "数据新闻趋势", suggestion: "学习用 Python / Excel 做数据挖掘和可视化" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能运营自媒体账号并理解平台算法，扩大内容传播力",
            projects: ["运营 1 个自媒体账号达到 1000 粉丝", "对 30 条内容数据复盘并优化发布策略"],
            resources: ["巨量算数/新榜数据平台", "抖音/微信公众号创作者学院", "运营研究社社媒专题", "刺猬公社行业分析"],
          }), name: "社交媒体运营", gap: "扩大传播力", suggestion: "运营 1 个自媒体账号，研究平台算法" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：新闻基础`, duration: `${w*2} 周`, goal: "建立新闻专业素养", tasks: ["阅读《新闻学概论》", "分析 10 篇优秀报道", "练习新闻写作"] },
          { phase: `第 ${w*2+1}-${w*4} 周：采编实战`, duration: `${w*2} 周`, goal: "掌握采访和编辑", tasks: ["完成 5 次真实采访", "编辑 3 篇稿件", "学习校对和排版"] },
          { phase: `第 ${w*4+1}-${w*5} 周：全媒体项目`, duration: `${w} 周`, goal: "完成融媒体作品", tasks: ["策划 1 个专题报道", "制作视频/图文/音频多形态内容", "建立个人作品集"] },
        ],
      };
    },
  },
  // 护士 / 护理
  {
    id: "nurse",
    title: "护士 / 护理",
    brief: "用专业护理守护患者康复与生命质量",
    pitch: "适合有爱心、耐心细致、愿意照护他人的人",
    match: ["护士", "护理", "护师", "icu", "手术室", "临床护理", "养老护理"],
    keywords: ["护理", "护士", "临床", "急救", "病理", "药理", "解剖", "患者", "病历", "输液", "注射", "监护", "康复", "老年护理", "儿科", "精神科"],
    interests: ["medical", "helping", "people"],
    preferences: ["helping", "communication"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isNurse = /护理|护士|医学/.test(major);
      return {
        summary: isNurse
          ? "你已有医学/护理基础，需在专科护理、护理管理和科研能力上继续精进"
          : `从${major}转向护理需要系统学习医学基础和护理技能`,
        skills: [
          { ...skillLevel(isNurse ? 3 : 1, 4, "core", {
            standard: "能熟练规范完成无菌操作、生命体征监测、注射输液等基础护理操作",
            projects: [
              "完成 50 次以上静脉穿刺练习",
              "练习 20 次无菌操作并录像自查",
              "整理基础护理操作 SOP 手册",
            ],
            resources: ["《基础护理学》人卫版", "丁香园护士频道", "中华护理学会", "中国大学 MOOC 护理学课程"],
          }), name: "基础护理技术", gap: "护理的核心操作", suggestion: "熟练掌握无菌操作、生命体征监测、注射输液等" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成所选专科的常见护理工作并处理突发情况",
            projects: [
              "选择 1-2 个专科方向完成轮转",
              "整理专科护理常见病例 10 例",
              "撰写 1 份专科护理心得报告",
            ],
            resources: ["《内科护理学》人卫版", "《外科护理学》人卫版", "丁香园专科护理论坛"],
          }), name: "临床专科护理", gap: "内外妇儿急危重症", suggestion: "选择 1-2 个专科方向深入学习" },
          { ...skillLevel(1, 3, "core", {
            standard: "能运用护理程序完成系统化的护理评估和护理计划",
            projects: [
              "完成 20 份完整护理评估记录",
              "针对 5 个典型病例制定护理计划",
              "做 1 次护理查房汇报",
            ],
            resources: ["《护理评估》人卫版", "NANDA 护理诊断手册", "中华护理杂志"],
          }), name: "护理评估与计划", gap: "系统化的护理思维", suggestion: "学习护理程序，做 20 份护理评估记录" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能与患者及家属进行有效沟通并提供情感支持",
            projects: [
              "参加 1 次护患沟通培训",
              "实习中完成 10 次以上健康宣教",
              "录制 3 次模拟沟通视频",
            ],
            resources: ["《护患沟通学》", "中国护士网沟通课程", "丁香园护理论坛"],
          }), name: "医患沟通", gap: "护理是人际工作", suggestion: "学习沟通技巧，参加角色扮演训练" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能熟练使用电子病历系统和护理管理软件",
            projects: [
              "学习 1 款主流电子病历系统操作",
              "整理 1 份护理信息化应用调研报告",
              "参与 1 次护理信息化项目",
            ],
            resources: ["《护理信息学》", "医院信息系统培训资料", "中华护理学会信息学组"],
          }), name: "护理信息学", gap: "数字化护理趋势", suggestion: "学习电子病历系统和护理管理软件" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：护理基础`, duration: `${w*2} 周`, goal: "建立护理知识体系", tasks: ["学习基础护理学", "学习解剖生理药理", "练习核心护理操作"] },
          { phase: `第 ${w*2+1}-${w*4} 周：临床轮转`, duration: `${w*2} 周`, goal: "积累科室经验", tasks: ["在内科/外科/急诊轮转", "书写护理记录", "参加护理查房"] },
          { phase: `第 ${w*4+1}-${w*5} 周：专科与认证`, duration: `${w} 周`, goal: "获取护士执业资格", tasks: ["备考护士执业资格考试", "选择专科方向", "准备医院面试"] },
        ],
      };
    },
  },
  // 药剂师
  {
    id: "pharmacist",
    title: "药剂师 / 药学",
    brief: "从药物研发到合理用药的全流程药学服务",
    pitch: "适合细致严谨、关注药物科学与患者用药安全的人",
    match: ["药剂师", "药学", "药物", "制药", "临床药师", "药厂", "药品注册", "gcp"],
    keywords: ["药学", "药物", "药理", "药剂", "临床药学", "药化", "药分", "药代", "gmp", "gcp", "药品注册", "处方", "配伍", "制剂", "分析", "有机化学"],
    interests: ["medical", "research", "analysis"],
    preferences: ["analytical", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isPharm = /药学|药理|药剂|制药|化学/.test(major);
      return {
        summary: isPharm
          ? `你已有${major}基础，需在临床药学、药物研发和药品监管上继续深入`
          : `从${major}转向药学方向需要补齐化学和药理学基础`,
        skills: [
          { ...skillLevel(isPharm ? 3 : 1, 4, "core", {
            standard: "能系统掌握药物作用机制并指导临床合理用药",
            projects: [
              "整理 50 种常用药物的药理学笔记",
              "针对 5 个常见疾病做药物治疗方案分析",
              "完成 10 份处方审核练习",
            ],
            resources: ["《药理学》人卫版", "《临床药物治疗学》", "丁香园用药助手", "UpToDate"],
          }), name: "药理学与药物治疗", gap: "合理用药的核心", suggestion: "系统学习药理学和临床药物治疗学" },
          { ...skillLevel(1, 4, "core", {
            standard: "能掌握常见剂型制备原理和药物分析方法，理解 GMP 规范",
            projects: [
              "完成 1 份制剂处方设计报告",
              "整理 1 份药物分析检验流程",
              "调研 1 家药企的 GMP 实施情况",
            ],
            resources: ["《药剂学》人卫版", "《药物分析》人卫版", "GMP 相关法规文件", "药智网"],
          }), name: "药物制剂与分析", gap: "药品质量保障", suggestion: "学习药剂学和药物分析，掌握 GMP 规范" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立完成处方审核、用药教育和药学查房",
            projects: [
              "参与药学门诊实习并完成 20 份记录",
              "做 5 次患者用药教育",
              "完成 1 份药学服务案例报告",
            ],
            resources: ["《临床药学实践》", "中国药师协会", "丁香园临床药学", "《临床药师工作手册》"],
          }), name: "临床药学实践", gap: "药学服务患者", suggestion: "学习用药教育和处方审核，参与药学门诊" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能理解药品注册流程和主要法规要求",
            projects: [
              "梳理 1 款药物的注册申报流程",
              "整理 NMPA 注册法规清单",
              "对比分析 IND/NDA 申报材料",
            ],
            resources: ["NMPA 官网", "ICH 指导原则", "《药品注册管理办法》", "药智网注册数据库"],
          }), name: "药品注册与法规", gap: "药品上市必经之路", suggestion: "学习 NMPA 注册法规和 ICH 指导原则" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能理解药物经济学评价方法并应用于合理用药决策",
            projects: [
              "完成 1 份药物经济学评价报告",
              "对比分析 2 种同类药物的成本效益",
              "阅读 5 篇药物经济学文献",
            ],
            resources: ["《药物经济学》", "中国药物经济学杂志", "ISPOR 官网"],
          }), name: "药物经济学", gap: "医保和合理用药决策", suggestion: "了解药物经济学评价方法" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：药学基础`, duration: `${w*2} 周`, goal: "建立药学知识体系", tasks: ["学习药理学和药剂学", "学习药物化学和分析", "了解药品监管法规"] },
          { phase: `第 ${w*2+1}-${w*4} 周：临床与研发`, duration: `${w*2} 周`, goal: "掌握临床药学或研发技能", tasks: ["参与药学门诊或实习", "学习处方审核", "了解药物研发流程"] },
          { phase: `第 ${w*4+1}-${w*5} 周：认证与实践`, duration: `${w} 周`, goal: "获取执业资格", tasks: ["备考执业药师或相关认证", "参与药企或医院实习", "准备面试"] },
        ],
      };
    },
  },
  // 健身教练 / 运动康复
  {
    id: "fitness-coach",
    title: "健身教练 / 运动康复",
    brief: "用运动科学帮助人们获得健康和体能提升",
    pitch: "适合热爱运动、关注健康、乐于带动他人的人",
    match: ["健身", "教练", "运动", "康复", "体能", "体育", "运动医学", "瑜伽", "普拉提"],
    keywords: ["健身", "运动", "康复", "体能", "解剖", "生理", "营养", "训练", "瑜伽", "普拉提", "运动医学", "损伤", "肌骨", "体态", "力量", "有氧", "拉伸"],
    interests: ["helping", "people", "build"],
    preferences: ["helping", "communication"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isSports = /体育|运动|康复|医学/.test(major);
      return {
        summary: isSports
          ? `你已有${major}基础，需在运动处方、康复技术和客户管理上继续精进`
          : `从${major}转向健身/运动康复需要补齐运动生理学和解剖学基础`,
        skills: [
          { ...skillLevel(isSports ? 3 : 1, 4, "core", {
            standard: "理解运动系统功能与能量代谢原理，能应用生理学知识指导训练设计",
            projects: ["为3种不同体质人群设计周期化训练方案并验证效果", "完成1份运动生理学知识图谱笔记"],
            resources: ["《运动生理学》王瑞元", "NSCA-CSCS教材《肌力与体能训练》", "ACSM运动测试与处方指南"],
          }), name: "运动生理学", gap: "科学训练的理论基础", suggestion: "学习运动生理、生物力学、能量代谢" },
          { ...skillLevel(1, 4, "core", {
            standard: "能完成常见运动损伤的评估，制定并实施康复训练方案",
            projects: ["针对5种常见运动损伤设计完整康复流程", "为1位慢性疼痛客户完成体态评估和康复方案"],
            resources: ["《运动康复学》王安利", "NASM-CES纠正性训练课程", "康复医学网公开课"],
          }), name: "运动康复技术", gap: "损伤预防与恢复", suggestion: "学习肌骨康复、体态评估、手法治疗" },
          { ...skillLevel(1, 3, "core", {
            standard: "能针对不同人群和目标设计完整周期化训练计划",
            projects: ["为减脂/增肌/体能三种目标各设计1份8周训练计划", "为1位特殊人群（老年人/孕妇/慢病）设计运动处方"],
            resources: ["NSCA-CSCS认证教材", "ACSM运动处方指南", "《周期化训练理论》Bompa"],
          }), name: "训练计划设计", gap: "个性化运动处方", suggestion: "学习 NSCA / ACSM 指南，设计 10 份训练计划" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解营养素作用，能制定符合训练目标的饮食方案",
            projects: ["为3种训练目标客户设计配套饮食方案", "完成1份常见补剂作用与适用场景对比报告"],
            resources: ["《运动营养学》张钧", "ISSN国际运动营养学会立场声明", "中国居民膳食指南"],
          }), name: "运动营养", gap: "三分练七分吃", suggestion: "学习运动营养学，制定饮食方案" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能独立完成客户开发、跟进、留存的全流程管理",
            projects: ["设计1套客户档案和进度追踪模板", "完成5位真实客户的完整服务周期复盘"],
            resources: ["《私教销售与沟通》", "ACE行为改变专项课程", "客户成功管理相关书籍"],
          }), name: "客户管理", gap: "私教的核心竞争力", suggestion: "学习客户沟通和目标管理技巧" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：运动科学基础`, duration: `${w*2} 周`, goal: "建立运动科学框架", tasks: ["学习运动解剖学和生理学", "学习生物力学", "了解常见运动损伤"] },
          { phase: `第 ${w*2+1}-${w*4} 周：康复与训练`, duration: `${w*2} 周`, goal: "掌握康复和训练技术", tasks: ["学习肌骨评估和康复手法", "考取健身教练或康复师认证", "设计训练计划"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累客户经验", tasks: ["带 5 位真实客户训练", "记录案例和效果", "准备职业认证考试"] },
        ],
      };
    },
  },
  // 酒店管理 / 旅游
  {
    id: "hospitality",
    title: "酒店管理 / 旅游",
    brief: "为旅客创造美好体验和高效服务运营",
    pitch: "适合热情好客、喜欢与人互动、关注服务细节的人",
    match: ["酒店", "旅游", " hospitality", "会展", "餐饮", "导游", "民宿", "度假村", "邮轮"],
    keywords: ["酒店", "旅游", "餐饮", "会展", "服务", "接待", "前台", "客房", "导游", "旅行社", "ota", "预订", "客户体验", "运营管理", "收益管理"],
    interests: ["people", "communication", "business"],
    preferences: ["communication", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isHosp = /酒店|旅游| hospitality|管理/.test(major);
      return {
        summary: isHosp
          ? `你已有${major}基础，需在收益管理、数字化运营和客户体验设计上继续深入`
          : `从${major}转向酒店/旅游需要补齐服务运营和客户管理基础`,
        skills: [
          { ...skillLevel(isHosp ? 3 : 1, 4, "core", {
            standard: "熟悉酒店各部门运营流程，能独立处理日常运营事务",
            projects: ["完成1次前厅或客房轮岗并产出轮岗报告", "为1家酒店梳理并优化1项SOP流程"],
            resources: ["《饭店管理》王文君", "万豪/希尔顿集团公开运营手册", "CHA国际酒店管理认证教材"],
          }), name: "酒店运营与管理", gap: "前厅/客房/餐饮/工程", suggestion: "学习酒店各部门 SOP，完成前厅或客房轮岗" },
          { ...skillLevel(1, 4, "core", {
            standard: "能熟练处理各类客诉和VIP接待，设计并改进服务触点",
            projects: ["梳理1家酒店客户旅程地图并设计改进方案", "完成10次客诉情景模拟演练"],
            resources: ["《服务设计》Stickdorn", "迪士尼服务体验课程", "《酒店服务质量管理》"],
          }), name: "客户服务与体验", gap: "服务是酒店的核心产品", suggestion: "学习服务设计，练习处理客诉和 VIP 接待" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解RevPAR等核心指标，能进行基础收益管理决策和OTA运营",
            projects: ["为1家酒店完成1周收益管理数据分析和策略调整", "设计1个OTA渠道营销方案"],
            resources: ["《酒店收益管理》", "HSMAI收益管理课程", "携程/Booking商户运营指南"],
          }), name: "收益管理与营销", gap: "RevPAR 是核心指标", suggestion: "学习收益管理系统，了解 OTA 渠道运营" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能熟练操作主流PMS系统完成日常业务",
            projects: ["完成Opera PMS从入住到结账的完整流程演练", "对比3款主流酒店PMS并输出选型报告"],
            resources: ["Opera PMS操作教程", "西软/石基官方培训文档", "酒店科技公众号"],
          }), name: "数字化工具", gap: "PMS / CRM / 智能客房", suggestion: "学习 Opera / 西软等 PMS 系统操作" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能用英语完成基础接待服务沟通",
            projects: ["完成1套酒店前台英语话术模板", "进行20次英语服务情景对话练习"],
            resources: ["剑桥酒店英语教材", "BBC Learning English", "多邻国酒店英语课程"],
          }), name: "多语言能力", gap: "国际酒店加分项", suggestion: "提升英语口语，学习第二外语基础" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：行业认知`, duration: `${w*2} 周`, goal: "了解酒店旅游行业全貌", tasks: ["阅读《饭店管理》", "分析 5 个酒店集团模式", "了解 OTA 和分销渠道"] },
          { phase: `第 ${w*2+1}-${w*4} 周：运营实战`, duration: `${w*2} 周`, goal: "掌握一线运营技能", tasks: ["在酒店/旅行社实习", "学习收益管理", "策划 1 个客户体验改进方案"] },
          { phase: `第 ${w*4+1}-${w*5} 周：管理提升`, duration: `${w} 周`, goal: "走向管理岗位", tasks: ["学习团队管理", "准备行业认证（如 CHA）", "准备面试"] },
        ],
      };
    },
  },
  // 艺术家 / 插画师
  {
    id: "artist",
    title: "艺术家 / 插画师",
    brief: "用视觉语言表达创意、情感和故事",
    pitch: "适合有独特审美、热爱创作、愿意用作品说话的人",
    match: ["艺术", "插画", "绘画", "美术", "设计", "视觉", "油画", "国画", "雕塑", "动画"],
    keywords: ["艺术", "插画", "绘画", "美术", "设计", "视觉", "ps", "procreate", "油画", "国画", "水彩", "素描", "色彩", "构图", "创意", "动画", "漫画"],
    interests: ["creative", "design", "content"],
    preferences: ["creative", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isArt = /艺术|美术|设计|动画/.test(major);
      return {
        summary: isArt
          ? `你已有${major}基础，需在个人风格、商业应用和作品运营上继续精进`
          : `从${major}转向艺术创作需要系统训练造型能力和艺术思维`,
        skills: [
          { ...skillLevel(isArt ? 3 : 1, 4, "core", {
            standard: "掌握素描、色彩、透视、人体结构等基础造型能力",
            projects: ["完成30张素描/色彩练习并整理成册", "临摹10张大师作品并写分析笔记"],
            resources: ["《伯里曼人体结构绘画教学》", "Proko人体结构视频课", "《色彩与光线》James Gurney"],
          }), name: "造型与表现", gap: "绘画的基本功", suggestion: "每天素描/色彩练习 2 小时，完成 30 张作品" },
          { ...skillLevel(1, 4, "core", {
            standard: "能熟练使用数字绘画工具完成商业标准插画",
            projects: ["完成10张不同风格的数字插画作品", "为1个虚拟品牌设计1套商业插画"],
            resources: ["Procreate官方教程", "Domestika数字插画课程", "《数码绘画技法》"],
          }), name: "数字绘画", gap: "商业插画的主流", suggestion: "学习 Procreate / Photoshop / Illustrator，完成 10 张数字作品" },
          { ...skillLevel(1, 3, "core", {
            standard: "能用视觉语言完成系列叙事作品",
            projects: ["为1个故事或品牌创作5张系列插画", "完成1本10页的图像小说/绘本草稿"],
            resources: ["《理解漫画》Scott McCloud", "Schoolism视觉叙事课程", "ArtStation优秀作品研究"],
          }), name: "创意与叙事", gap: "作品的思想性", suggestion: "学习视觉叙事，为故事/品牌/IP 创作系列插画" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解插画在不同商业场景的应用，能交付符合客户需求的稿件",
            projects: ["完成1个出版或广告插画模拟委托", "为1个IP设计衍生品插画方案"],
            resources: ["《插画师职业指南》", "Behance商业插画案例分析", "站酷高高手商业插画课"],
          }), name: "商业应用", gap: "从艺术到市场", suggestion: "了解插画在出版/广告/游戏/文创中的应用" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能建立并运营个人作品展示渠道",
            projects: ["搭建个人作品集网站", "运营1个社交媒体账号3个月并积累作品"],
            resources: ["ArtStation / 站酷作品集平台", "《个人品牌》", "小红书/Instagram艺术家运营案例"],
          }), name: "个人品牌", gap: "艺术家的商业价值", suggestion: "运营社交媒体账号，参加艺术展览和比赛" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：基础训练`, duration: `${w*2} 周`, goal: "夯实造型基础", tasks: ["每天 2 小时素描/色彩练习", "临摹 10 张大师作品", "学习透视和人体结构"] },
          { phase: `第 ${w*2+1}-${w*4} 周：数字创作`, duration: `${w*2} 周`, goal: "掌握数字工具和风格", tasks: ["学习数字绘画软件", "创作 10 张原创插画", "建立个人风格"] },
          { phase: `第 ${w*4+1}-${w*5} 周：商业与展示`, duration: `${w} 周`, goal: "实现商业落地", tasks: ["接 2-3 个商业委托", "建立作品集网站", "参加展览或比赛"] },
        ],
      };
    },
  },
  // 建筑师
  {
    id: "architect",
    title: "建筑师",
    brief: "用空间设计和结构美学塑造人居环境",
    pitch: "适合对空间有感知力、关注人与环境关系的人",
    match: ["建筑师", "建筑设计", "建筑学", "注册建筑师", "室内设计", "景观", "城市规划"],
    keywords: ["建筑", "设计", "cad", "sketchup", "rhino", "revit", "建筑史", "构造", "结构", "建筑物理", "建筑美学", "城市规划", "景观", "参数化", "bim"],
    interests: ["design", "creative", "build"],
    preferences: ["creative", "analytical"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isArch = /建筑|城规|景观|室内/.test(major);
      return {
        summary: isArch
          ? `你已有${major}基础，需在建筑理论、数字化设计和可持续建筑上继续深入`
          : `从${major}转向建筑需要补齐建筑史、设计基础和规范知识`,
        skills: [
          { ...skillLevel(isArch ? 3 : 1, 4, "core", {
            standard: "能独立完成从概念到方案表达的完整设计流程",
            projects: ["每周完成1个快题设计并积累10个方案", "完成1个完整的住宅或公共建筑设计方案"],
            resources: ["《建筑空间组合论》彭一刚", "ArchDaily优秀案例分析", "《建筑设计与表达》"],
          }), name: "建筑设计与表达", gap: "空间思维和设计能力", suggestion: "每周完成 1 个快题设计，学习草图和模型表达" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握建筑构造、物理和规范知识，能在设计中合理应用",
            projects: ["为1个建筑方案完成构造详图和材料选型", "完成1份建筑防火规范应用分析报告"],
            resources: ["《建筑构造》", "《建筑物理》柳孝图", "民用建筑设计通则GB50352"],
          }), name: "建筑技术与规范", gap: "构造/材料/物理/法规", suggestion: "学习建筑构造、建筑物理和防火规范" },
          { ...skillLevel(1, 3, "core", {
            standard: "能使用BIM和参数化工具完成设计与表达",
            projects: ["用Revit完成1个建筑模型BIM正向设计", "用Rhino+Grasshopper完成1个参数化设计实验"],
            resources: ["Revit官方教程", "Grasshopper Primer", "Lumion渲染教程"],
          }), name: "数字化设计", gap: "BIM / 参数化 / 渲染", suggestion: "学习 Rhino + Grasshopper / Revit / Lumion" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解中外建筑史脉络和主要理论流派",
            projects: ["完成1份中外建筑史对比研究笔记", "分析5个经典建筑案例并撰写理论文章"],
            resources: ["《建筑十书》维特鲁威", "《现代建筑一部批判史》弗朗姆普顿", "《中国建筑史》潘谷西"],
          }), name: "建筑历史与理论", gap: "设计的思想根基", suggestion: "阅读《建筑十书》《现代建筑一部批判史》" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解绿色建筑评价体系，能在设计中应用可持续策略",
            projects: ["为1个建筑方案设计可持续策略并分析效益", "完成LEED或WELL认证基础知识学习"],
            resources: ["LEED v4参考指南", "被动房设计标准PHI", "《绿色建筑评价标准》GB/T50378"],
          }), name: "可持续建筑", gap: "绿色建筑是趋势", suggestion: "学习 LEED / 被动房 / 零能耗建筑设计" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：设计基础`, duration: `${w*2} 周`, goal: "建立建筑设计能力", tasks: ["学习建筑史和理论", "每周 1 个快题练习", "学习手绘和模型制作"] },
          { phase: `第 ${w*2+1}-${w*4} 周：技术与数字化`, duration: `${w*2} 周`, goal: "掌握技术和工具", tasks: ["学习建筑构造和规范", "学习 BIM 和参数化设计", "完成 1 个数字化设计项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目与认证`, duration: `${w} 周`, goal: "积累作品并准备认证", tasks: ["完成 1 个完整建筑设计方案", "整理作品集", "了解注册建筑师考试"] },
        ],
      };
    },
  },
  // 航空航天工程师
  {
    id: "aerospace",
    title: "航空航天工程师",
    brief: "设计飞行器与探索宇宙的尖端技术岗",
    pitch: "适合对天空和宇宙有无限向往、数理基础扎实的人",
    match: ["航空", "航天", "飞行器", "卫星", "无人机", "宇航", "火箭", "气动", "飞控"],
    keywords: ["航空", "航天", "飞行器", "卫星", "无人机", "气动", "结构", "控制", "导航", "推进", "材料", "python", "matlab", "cfd", "复合材料", "轨道"],
    interests: ["tech", "research", "build"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isAero = /航空|航天|飞行器|力学/.test(major);
      return {
        summary: isAero
          ? `你已有${major}基础，需在先进气动、飞控系统和航天器设计上继续深入`
          : `从${major}转向航空航天需要补齐空气动力学、结构力学和控制理论基础`,
        skills: [
          { ...skillLevel(isAero ? 3 : 1, 4, "core", {
            standard: "理解气动原理，能用CFD工具完成基础流场分析",
            projects: ["用XFLR5或ANSYS完成3个翼型流场分析", "设计1个简单翼型并分析升阻特性"],
            resources: ["《空气动力学》钱翼稷", "Anderson《Fundamentals of Aerodynamics》", "NASA Glenn气动教程"],
          }), name: "空气动力学", gap: "飞行器设计的核心", suggestion: "学习气动原理，用 CFD 做 3 个流场分析" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握结构力学原理，能用有限元工具进行结构分析",
            projects: ["用ANSYS完成1个机翼结构有限元分析", "设计1个轻量化结构方案并验证强度"],
            resources: ["《飞行器结构力学》", "《复合材料结构设计》", "ANSYS结构分析教程"],
          }), name: "飞行器结构设计", gap: "强度、刚度、轻量化", suggestion: "学习复合材料结构设计，用有限元分析" },
          { ...skillLevel(1, 3, "core", {
            standard: "理解控制理论，能进行基础飞控系统仿真",
            projects: ["用MATLAB/Simulink完成1个飞控系统仿真", "设计1个PID控制器并调参验证"],
            resources: ["《自动控制原理》胡寿松", "《飞行控制系统》", "MATLAB/Simulink控制工具箱教程"],
          }), name: "飞行控制与导航", gap: "GNC 系统", suggestion: "学习控制理论和惯性导航，做飞控仿真" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解主流推进系统工作原理和性能特性",
            projects: ["对比分析3种发动机的性能特点", "完成1份涡扇或火箭发动机原理分析报告"],
            resources: ["《航空发动机原理》", "《火箭发动机基础》Sutton", "NASA推进系统教程"],
          }), name: "推进系统", gap: "发动机原理", suggestion: "了解涡扇/火箭发动机工作原理" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解轨道力学基础和航天器总体设计流程",
            projects: ["用STK完成1个卫星轨道设计", "设计1个简易卫星概念方案"],
            resources: ["《航天器轨道力学》", "《Spacecraft Systems Engineering》", "STK卫星工具包教程"],
          }), name: "航天器设计", gap: "卫星/火箭总体设计", suggestion: "了解轨道力学和航天器系统工程" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：力学与气动`, duration: `${w*2} 周`, goal: "建立航空力学基础", tasks: ["学习空气动力学", "学习结构力学", "用 CFD 做流场分析"] },
          { phase: `第 ${w*2+1}-${w*4} 周：结构与控制`, duration: `${w*2} 周`, goal: "掌握结构设计和飞控", tasks: ["学习飞行器结构设计", "学习控制理论和导航", "做飞控仿真项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：综合项目`, duration: `${w} 周`, goal: "完成设计项目", tasks: ["设计 1 个飞行器概念方案", "参加航空类竞赛", "准备面试"] },
        ],
      };
    },
  },
  // 销售
  {
    id: "sales",
    title: "销售 / 商务 BD",
    brief: "把产品卖出去，把客户关系建起来",
    pitch: "适合外向、喜欢和人打交道、抗压能力强的人",
    match: ["销售", "商务", "bd", "客户经理"],
    keywords: ["销售", "商务", "bd", "客户", "谈判", "业绩", "kpi", "渠道", "成单", "陌拜", "拜访", "转化", "回款"],
    interests: ["business", "communication", "sales"],
    preferences: ["communication", "leading"],
    build: ({ weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向销售/商务方向需要建立客户开发、关系维护和谈判能力",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成客户开发全流程，持续获取有效线索",
            projects: ["完成50个真实客户陌生拜访并复盘", "设计1套针对目标行业的客户开发流程"],
            resources: ["《销售圣经》", "《SPIN销售》Neil Rackham", "《挑战者销售》"],
          }), name: "客户开发", gap: "销售的根基", suggestion: "每天 30 个陌生拜访电话" },
          { ...skillLevel(1, 4, "core", {
            standard: "能用FAB法则清晰介绍产品价值并应对客户异议",
            projects: ["整理1份完整产品FAB话术手册", "完成20次产品介绍演练并录像复盘"],
            resources: ["《影响力》Cialdini", "《销售洗脑》Martin Limbeck", "FAB销售法则培训资料"],
          }), name: "产品介绍", gap: "FAB 法则", suggestion: "整理产品话术，做 20 次产品介绍演练" },
          { ...skillLevel(1, 3, "core", {
            standard: "能主导商务谈判，达成双赢协议",
            projects: ["完成10次谈判角色扮演演练", "复盘3个真实谈判案例并优化策略"],
            resources: ["《优势谈判》Roger Dawson", "《哈佛经典谈判术》", "SPIN销售实战指南"],
          }), name: "商务谈判", gap: "影响业绩的关键", suggestion: "学习 SPIN 谈判法，角色扮演 10 次" },
          { ...skillLevel(2, 3, "auxiliary", {
            standard: "能熟练使用主流CRM系统管理客户和销售流程",
            projects: ["在1款CRM系统中搭建1个销售漏斗管理流程", "完成20条客户数据录入和跟进管理"],
            resources: ["Salesforce官方Trailhead教程", "纷享销客操作手册", "《销售管理》"],
          }), name: "CRM 系统", gap: "销售管理工具", suggestion: "熟悉 Salesforce/纷享销客等系统" },
          { ...skillLevel(2, 2, "bonus", {
            standard: "对1-2个目标行业有深入理解，能与客户专业对话",
            projects: ["完成1份目标行业研究报告", "整理10个目标客户的业务痛点分析"],
            resources: ["36氪/虎嗅行业报告", "目标行业上市公司年报", "艾瑞咨询/IDC行业分析"],
          }), name: "行业知识", gap: "专业感来源", suggestion: "选定 1-2 个行业深入研究" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：销售基础认知`, duration: `${w} 周`, goal: "理解销售本质", tasks: ["阅读《销售圣经》《影响力》", "分析 5 个优秀销售案例", "整理销售知识框架"] },
          { phase: `第 ${w+1}-${w*2} 周：话术与产品`, duration: `${w} 周`, goal: "掌握产品介绍能力", tasks: ["整理产品 FAB 话术", "每天 1 次产品介绍演练", "录视频回看改进"] },
          { phase: `第 ${w*2+1}-${w*3} 周：实战练习`, duration: `${w} 周`, goal: "完成 50 个真实客户接触", tasks: ["每天 5 个客户电话", "每周 2 个面对面拜访", "复盘每场沟通"] },
        ],
      };
    },
  },
  // 园林 / 风景园林设计师
  {
    id: "landscape-architect",
    title: "园林 / 风景园林设计师",
    brief: "用植物、地形和空间设计创造宜人室外环境",
    pitch: "适合热爱自然、关注空间美学和生态环境的人",
    match: ["园林", "风景园林", "景观设计", "园艺", "绿化", "造园", "风景"],
    keywords: ["园林", "风景", "景观", "植物", "绿化", "园艺", "生态", "造园", "cad", "sketchup", "lumion", "ps", "地形", "种植", "规划", "公园", "庭院", "湿地"],
    interests: ["design", "creative", "build"],
    preferences: ["creative", "analytical"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isLandscape = /园林|风景|景观|园艺|植物|林学/.test(major);
      return {
        summary: isLandscape
          ? `你已有${major}基础，需在数字化设计、生态规划和工程落地能力上继续深入`
          : `从${major}转向园林/风景园林需要补齐植物学、设计基础和工程知识`,
        skills: [
          { ...skillLevel(isLandscape ? 3 : 1, 4, "core", {
            standard: "掌握常见园林植物特性，能进行植物配置和群落设计",
            projects: ["建立100种园林植物数据库（含形态/习性/应用）", "为1个场地设计完整植物配置方案"],
            resources: ["《园林树木学》陈有民", "《花卉学》", "中国植物志在线版"],
          }), name: "植物与生态", gap: "植物配置和生态群落设计", suggestion: "学习园林树木学、花卉学，建立 100 种植物数据库" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成从概念方案到施工图的全流程设计",
            projects: ["完成3个小型景观项目（庭院/小区/公园节点）", "完成1个完整项目从概念到施工图设计"],
            resources: ["《风景园林设计》王晓俊", "《景观设计师便携手册》", "古德设计/景观中国优秀案例"],
          }), name: "园林设计", gap: "从概念到施工图的全流程", suggestion: "学习从方案到施工图设计，完成 3 个小型景观项目" },
          { ...skillLevel(1, 3, "core", {
            standard: "能熟练使用CAD、SketchUp、Lumion完成设计和渲染",
            projects: ["用SketchUp+Lumion完成1个景观方案建模和渲染", "完成1套CAD施工图绘制"],
            resources: ["AutoCAD官方教程", "SketchUp SketchUp Campus", "Lumion渲染教程"],
          }), name: "数字化设计工具", gap: "CAD / SketchUp / Lumion", suggestion: "学习参数化设计和效果渲染" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解园林工程施工工艺和造价基础",
            projects: ["为1个景观项目编制工程量清单和造价估算", "完成1份土方/水景/种植工程施工组织方案"],
            resources: ["《风景园林工程》", "园林绿化工程预算定额", "施工组织设计规范"],
          }), name: "风景园林工程", gap: "施工组织和造价", suggestion: "学习土方、水景、种植工程基础" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解海绵城市和生态修复理念，能在设计中应用",
            projects: ["为1个场地设计海绵城市雨水管理方案", "完成1份棕地修复案例分析报告"],
            resources: ["《海绵城市建设技术指南》", "《棕地修复与景观再生》", "SITES可持续场地认证"],
          }), name: "生态修复与可持续", gap: "行业趋势方向", suggestion: "学习海绵城市、棕地修复等概念" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：植物与设计基础`, duration: `${w*2} 周`, goal: "建立园林核心知识", tasks: ["学习园林树木学和花卉学", "学习园林设计原理", "临摹 10 个优秀景观案例"] },
          { phase: `第 ${w*2+1}-${w*4} 周：数字化与工程`, duration: `${w*2} 周`, goal: "掌握工具和工程知识", tasks: ["学习 CAD / SketchUp / Lumion", "学习园林工程基础", "完成 1 个完整景观设计方案"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "积累作品集", tasks: ["参与 1 个真实景观项目", "整理作品集", "准备注册景观设计师考试"] },
        ],
      };
    },
  },
  // 农业 / 农艺师
  {
    id: "agronomist",
    title: "农业 / 农艺师",
    brief: "用科学方法提升农作物产量与品质",
    pitch: "适合关注粮食安全、愿意扎根田间地头的人",
    match: ["农学", "农艺", "农业", "种植", " farming", "作物", "园艺师"],
    keywords: ["农业", "农学", "作物", "种植", "育种", "土壤", "肥料", "病虫害", "农药", "灌溉", "温室", "大田", "遥感", "数据分析", "气象", "植物保护"],
    interests: ["research", "build", "helping"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isAgri = /农|植物|土壤|作物/.test(major);
      return {
        summary: isAgri
          ? `你已有${major}基础，需在智慧农业、育种技术和产业化运营上继续深入`
          : `从${major}转向农业方向需要补齐植物生理、土壤学和栽培技术`,
        skills: [
          { ...skillLevel(isAgri ? 3 : 1, 4, "core", {
            standard: "掌握主要作物栽培和育种技术，能设计田间试验",
            projects: ["参与1个田间试验并完成数据分析报告", "为1种作物设计完整栽培技术方案"],
            resources: ["《作物栽培学》", "《作物育种学总论》盖钧镒", "中国农技推广网"],
          }), name: "作物栽培与育种", gap: "农业生产的核心", suggestion: "学习作物栽培学和育种学，参与田间试验" },
          { ...skillLevel(1, 4, "core", {
            standard: "能进行土壤检测分析并制定配方施肥方案",
            projects: ["完成1份土壤样本检测和配方施肥方案", "对比3种肥料方案的作物产量效果"],
            resources: ["《土壤学》黄昌勇", "测土配方施肥技术规范", "中国土壤数据库"],
          }), name: "土壤与肥料", gap: "土地是农业的根基", suggestion: "学习土壤学，掌握测土配方施肥" },
          { ...skillLevel(1, 3, "core", {
            standard: "能识别常见病虫害并制定防治方案",
            projects: ["建立50种常见病虫害识别图鉴", "为1种作物设计综合防治方案"],
            resources: ["《农业植物病理学》", "《农业昆虫学》", "全国农业病虫害监测预警系统"],
          }), name: "植物保护", gap: "病虫害防治", suggestion: "学习植保知识，识别 50 种常见病虫害" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "了解智慧农业技术应用，能进行基础数据分析",
            projects: ["用遥感数据完成1块农田长势分析", "设计1个简易温室物联网监测方案"],
            resources: ["《智慧农业》", "大疆农业无人机教程", "中国农业大数据平台"],
          }), name: "智慧农业", gap: "精准农业趋势", suggestion: "学习无人机、物联网和遥感在农业中的应用" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "理解农业产业链和经营模式，具备产业化思维",
            projects: ["分析1个农业品牌的产业链和盈利模式", "为1种农产品设计品牌化运营方案"],
            resources: ["《农业经济学》", "农业农村部产业报告", "乡村振兴案例库"],
          }), name: "农业经济", gap: "产业化思维", suggestion: "了解农业产业链和品牌化运营" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：农业基础`, duration: `${w*2} 周`, goal: "建立农学知识体系", tasks: ["学习植物生理学和土壤学", "学习作物栽培学", "了解常见病虫害"] },
          { phase: `第 ${w*2+1}-${w*4} 周：技术与智慧农业`, duration: `${w*2} 周`, goal: "掌握现代农业技术", tasks: ["学习育种和植保技术", "学习智慧农业工具", "参与 1 个田间试验"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累经验", tasks: ["在农场或农企实习", "备考农艺师认证", "准备面试"] },
        ],
      };
    },
  },
  // 兽医 / 动物医学
  {
    id: "veterinarian",
    title: "兽医 / 动物医学",
    brief: "用医学知识守护动物健康与公共卫生",
    pitch: "适合有爱心、关注动物福利、愿意动手实操的人",
    match: ["兽医", "动物医学", "动物科学", "宠物医生", "兽药"],
    keywords: ["兽医", "动物", "宠物", "临床", "解剖", "病理", "药理", "外科", "内科", "麻醉", "影像", "疫苗", "畜牧", "禽病", "传染病", "寄生虫"],
    interests: ["medical", "research", "helping"],
    preferences: ["analytical", "helping"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isVet = /兽医|动物|医学/.test(major);
      return {
        summary: isVet
          ? `你已有${major}基础，需在临床实操、影像诊断和专科方向上继续精进`
          : `从${major}转向兽医需要系统学习动物解剖、病理和药理学`,
        skills: [
          { ...skillLevel(isVet ? 3 : 1, 4, "core", {
            standard: "掌握主要动物解剖结构和生理功能",
            projects: ["完成1种动物的解剖结构图谱笔记", "对比3种动物（犬/猫/禽）生理差异"],
            resources: ["《动物解剖学》", "《动物生理学》", "Veterinary Anatomy Atlas在线图谱"],
          }), name: "动物解剖与生理", gap: "兽医的理论根基", suggestion: "系统学习动物解剖学和生理学" },
          { ...skillLevel(1, 4, "core", {
            standard: "能完成基础临床检查和影像诊断，形成诊断思路",
            projects: ["完成50个病例的影像诊断读片练习", "整理10个典型病例的诊断流程"],
            resources: ["《兽医临床诊断学》", "《小动物影像诊断学》", "VIN兽医信息网络"],
          }), name: "临床诊断", gap: "兽医的核心能力", suggestion: "学习影像诊断（X光/B超），完成 50+ 病例" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握软组织外科基础，能完成常见小手术",
            projects: ["参与10台外科手术并撰写手术记录", "完成1份常见外科手术流程笔记"],
            resources: ["《小动物外科学》Fossum", "《兽医外科手术学》", "World Small Animal Veterinary协会教程"],
          }), name: "外科手术", gap: "实操关键技能", suggestion: "学习软组织外科基础，参与 10 台手术" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "理解兽药作用机理，能制定安全用药和免疫方案",
            projects: ["设计1份宠物基础免疫接种时间表", "整理常见兽药用法和禁忌清单"],
            resources: ["《兽医药理学》", "《兽医药物治疗学》", "WSAVA疫苗接种指南"],
          }), name: "药理与疫苗", gap: "用药安全", suggestion: "学习兽医药理学和免疫接种方案" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解人兽共患病防控和食品安全基础",
            projects: ["完成1份人兽共患病防控案例分析", "设计1份动物源性食品安全检查清单"],
            resources: ["《兽医公共卫生学》", "《流行病学》", "OIE世界动物卫生组织指南"],
          }), name: "公共卫生", gap: "人兽共患病防控", suggestion: "学习流行病学和食品安全" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：基础医学`, duration: `${w*2} 周`, goal: "建立动物医学框架", tasks: ["学习动物解剖和生理", "学习病理学和药理学", "了解常见动物疾病"] },
          { phase: `第 ${w*2+1}-${w*4} 周：临床技能`, duration: `${w*2} 周`, goal: "掌握诊断和治疗", tasks: ["学习影像诊断", "练习外科手术基础", "在宠物医院或牧场实习"] },
          { phase: `第 ${w*4+1}-${w*5} 周：认证与就业`, duration: `${w} 周`, goal: "获取执业资格", tasks: ["备考执业兽医师", "选择专科方向（小动物/大动物）", "准备面试"] },
        ],
      };
    },
  },
  // 社会工作 / 社工
  {
    id: "social-worker",
    title: "社会工作者 / 社工",
    brief: "用专业方法帮助个人、家庭和社区解决社会问题",
    pitch: "适合有同理心、关注社会公平、愿意深入基层的人",
    match: ["社工", "社会工作", "社会工作者", "社区", "ngo", "公益"],
    keywords: ["社工", "社会", "社区", "公益", "ngo", "福利", "个案", "小组工作", "社区工作", "政策", "维权", "心理", "救助", "养老", "儿童保护", "干预"],
    interests: ["helping", "people", "communication"],
    preferences: ["helping", "communication"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isSoc = /社会|社工|公共|政治|人口/.test(major);
      return {
        summary: isSoc
          ? `你已有${major}基础，需在个案管理、政策倡导和项目运营上继续精进`
          : `从${major}转向社工方向需要建立社会学理论和实务方法`,
        skills: [
          { ...skillLevel(isSoc ? 3 : 1, 4, "core", {
            standard: "掌握个案、小组、社区三大工作方法并能在实务中应用",
            projects: ["完成10个个案模拟并撰写个案记录", "设计并组织1次小组工作活动"],
            resources: ["《社会工作实务》", "《个案工作》许莉娅", "中国社会工作网"],
          }), name: "社会工作方法", gap: "个案/小组/社区三大方法", suggestion: "学习三大工作方法，完成 10 个个案模拟" },
          { ...skillLevel(1, 4, "core", {
            standard: "理解人各发展阶段与社会环境互动，能评估服务对象处境",
            projects: ["完成1份服务对象生态系统评估报告", "分析3个典型案例的社会环境影响因素"],
            resources: ["《人类行为与社会环境》", "《发展心理学》林崇德", "《社会学概论》"],
          }), name: "人类行为与社会环境", gap: "理解服务对象的基础", suggestion: "学习发展心理学和社会学" },
          { ...skillLevel(1, 3, "core", {
            standard: "熟悉主要社会政策和法规，能在实务中应用",
            projects: ["整理1份社会政策法规应用手册", "完成1份政策对服务对象影响分析"],
            resources: ["《社会政策概论》", "未成年人保护法/残疾人保障法等法规汇编", "民政部政策法规库"],
          }), name: "社会政策与法规", gap: "社工实践的政策依据", suggestion: "学习社会救助、儿童保护、残疾人权益等法规" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能独立设计和评估1个公益项目",
            projects: ["设计1个完整的社区或公益项目方案", "完成1个项目预算和评估指标设计"],
            resources: ["《公益项目设计与评估》", "NGO资讯中心课程", "中国基金会中心项目案例"],
          }), name: "项目管理", gap: "NGO 和社区项目运营", suggestion: "学习项目设计和评估，管理 1 个公益项目" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "掌握基础心理咨询技术，能进行初步心理支持",
            projects: ["完成10次倾听和共情练习", "整理1套常见心理干预技术手册"],
            resources: ["《心理咨询基础》", "《助人技术》Hill", "简单心理/壹心理公开课"],
          }), name: "心理干预", gap: "服务中的心理支持", suggestion: "学习基础心理咨询技术" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：理论基础`, duration: `${w*2} 周`, goal: "建立社工知识体系", tasks: ["学习社会工作导论", "学习人类行为与社会环境", "了解社会政策法规"] },
          { phase: `第 ${w*2+1}-${w*4} 周：实务训练`, duration: `${w*2} 周`, goal: "掌握三大工作方法", tasks: ["练习个案管理和小组工作", "参与社区调研", "在 NGO 或社区实习"] },
          { phase: `第 ${w*4+1}-${w*5} 周：认证与就业`, duration: `${w} 周`, goal: "获取职业资格", tasks: ["备考社会工作者职业水平考试", "整理实务案例", "准备面试"] },
        ],
      };
    },
  },
  // 影视 / 导演 / 编导
  {
    id: "filmmaker",
    title: "影视 / 导演 / 编导",
    brief: "用影像语言讲述故事、表达思想",
    pitch: "适合有想象力、热爱叙事、愿意用镜头表达的人",
    match: ["导演", "编导", "影视", "制片", "摄影", "剪辑", "广电"],
    keywords: ["影视", "导演", "编导", "摄影", "剪辑", "制片", "剧本", "分镜", "pr", "fcpx", "da Vinci", "调色", "灯光", "录音", "后期", "特效", "短视频"],
    interests: ["creative", "content", "communication"],
    preferences: ["creative", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isFilm = /影视|编导|导演|广电|戏剧|传媒/.test(major);
      return {
        summary: isFilm
          ? `你已有${major}基础，需在项目实操、类型专精和个人风格上继续深入`
          : `从${major}转向影视方向需要建立视听语言、叙事和技术工具基础`,
        skills: [
          { ...skillLevel(isFilm ? 3 : 1, 4, "core", {
            standard: "能独立完成拉片分析，熟练运用镜头语言和蒙太奇进行视听表达",
            projects: ["拉片分析 20 部经典影片并输出分析报告", "拍摄并剪辑 1 个 3 分钟短片"],
            resources: ["《电影艺术：形式与风格》大卫·波德维尔", "B站 拉片教程", "Cinema Tyler YouTube 频道"],
          }), name: "视听语言", gap: "影视表达的基本功", suggestion: "学习镜头语言、蒙太奇理论，拉片 20 部" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成短片剪辑和基础调色，工作流规范高效",
            projects: ["用 DaVinci Resolve 完成 5 个剪辑练习", "为 1 个短片完成调色和成片输出"],
            resources: ["DaVinci Resolve 官方培训教程", "B站 PR/达芬奇教程", "《剪辑的语法》"],
          }), name: "剪辑与后期", gap: "后期是第二导演", suggestion: "学习 Premiere / DaVinci Resolve，完成 5 个剪辑练习" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立完成短片剧本创作，结构完整、人物立得住",
            projects: ["写 3 个 5 分钟短片剧本", "将 1 个剧本发展为完整分镜脚本"],
            resources: ["《故事》罗伯特·麦基", "《救猫咪》布莱克·斯奈德", "B站 剧本写作课程"],
          }), name: "剧本与叙事", gap: "故事是核心", suggestion: "学习三幕式结构，写 3 个短片剧本" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能独立完成布光和构图设计，画面质感达到播出标准",
            projects: ["完成 5 组不同场景的实拍练习", "为 1 个短片设计完整摄影方案"],
            resources: ["《摄影的艺术》Bruce Barnbaum", "B站 摄影灯光教程", "Aputure 灯光教学"],
          }), name: "摄影与灯光", gap: "画面质感的关键", suggestion: "学习摄影构图和布光，完成 5 组实拍" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能独立策划短片项目的预算、进度和人员调度",
            projects: ["为 1 个短片项目制定完整制片计划", "组织 1 次小型剧组拍摄"],
            resources: ["《独立制片》", "B站 制片管理教程", "影视工业网"],
          }), name: "制片管理", gap: "项目落地能力", suggestion: "学习制片流程和预算管理" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：视听基础`, duration: `${w*2} 周`, goal: "建立影视语言能力", tasks: ["学习视听语言和蒙太奇", "拉片 20 部经典", "学习剧本写作基础"] },
          { phase: `第 ${w*2+1}-${w*4} 周：技术工具`, duration: `${w*2} 周`, goal: "掌握后期和拍摄技能", tasks: ["学习 Premiere / DaVinci", "完成 5 个剪辑练习", "实拍 3 个短片"] },
          { phase: `第 ${w*4+1}-${w*5} 周：作品创作`, duration: `${w} 周`, goal: "完成可展示的影视作品", tasks: ["从剧本到成片完成 1 个短片", "参加影展或比赛", "整理作品集"] },
        ],
      };
    },
  },
  // 音乐 / 表演艺术
  {
    id: "musician",
    title: "音乐 / 表演艺术",
    brief: "用声音和表演传递情感与艺术",
    pitch: "适合有音乐天赋、热爱舞台、愿意持续练习的人",
    match: ["音乐", "声乐", "器乐", "钢琴", "作曲", "表演", "舞蹈", "指挥", "音乐剧"],
    keywords: ["音乐", "声乐", "钢琴", "吉他", "作曲", "编曲", "乐理", "和声", "视唱练耳", "midi", "logic pro", "cubase", "ableton", "混音", "表演", "舞蹈", "舞台"],
    interests: ["creative", "content", "communication"],
    preferences: ["creative", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isMusic = /音乐|声乐|器乐|作曲|舞蹈|表演|艺术/.test(major);
      return {
        summary: isMusic
          ? `你已有${major}基础，需在作品积累、商业化和个人品牌上继续精进`
          : `从${major}转向音乐/表演需要系统训练乐理、演奏/演唱和创作能力`,
        skills: [
          { ...skillLevel(isMusic ? 3 : 1, 4, "core", {
            standard: "掌握乐理、和声学和视唱练耳，能准确读谱和听音记谱",
            projects: ["完成 50 条视唱练耳练习", "为 3 首歌曲做和声编配分析"],
            resources: ["《基本乐理》李重光", "EarMaster 视唱练耳软件", "B站 乐理教程"],
          }), name: "乐理与视唱", gap: "音乐的理论基础", suggestion: "系统学习乐理、和声学、视唱练耳" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成 5 首完整曲目的演奏/演唱，达到舞台演出水平",
            projects: ["准备 5 首完整曲目并录制视频", "参加 1 次公开演出或比赛"],
            resources: ["《钢琴基础教程》", "B站 演奏教学", "Simply Piano / Yousician App"],
          }), name: "演奏/演唱技能", gap: "核心表现力", suggestion: "每天 2 小时专项练习，准备 5 首完整曲目" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立完成原创作品的编曲和制作，作品结构完整、配器合理",
            projects: ["完成 3 首原创作品编曲", "为 1 首作品做完整 MIDI 制作和混音"],
            resources: ["《编曲的力量》", "B站 编曲教程", "Splice 音色素材库"],
          }), name: "作曲与编曲", gap: "创作能力是核心竞争力", suggestion: "学习 MIDI 制作和编曲，完成 3 首原创作品" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能熟练使用 1 款主流 DAW 完成录音、编曲和混音全流程",
            projects: ["用 Logic Pro / Ableton Live 完成 3 首作品制作", "搭建家庭录音棚并完成 1 次录音"],
            resources: ["Logic Pro 官方手册", "B站 DAW 教程", "《混音指南》Mike Senior"],
          }), name: "音乐制作软件", gap: "数字音乐时代必备", suggestion: "学习 Logic Pro / Ableton Live / Cubase" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解音乐版权、发行和经纪运作，能完成数字音乐上架",
            projects: ["将 1 首原创作品发行到网易云/QQ音乐", "为个人音乐品牌制定 1 份运营方案"],
            resources: ["《音乐商业》", "腾讯音乐人/网易音乐人入驻指南", "B站 音乐运营教程"],
          }), name: "音乐商业", gap: "变现能力", suggestion: "了解版权、经纪和数字音乐发行" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：理论与基础`, duration: `${w*2} 周`, goal: "建立音乐理论框架", tasks: ["学习乐理和和声学", "每天视唱练耳 30 分钟", "学习 1 种制作软件"] },
          { phase: `第 ${w*2+1}-${w*4} 周：技能精进`, duration: `${w*2} 周`, goal: "提升演奏/演唱和创作", tasks: ["每天 2 小时专项练习", "学习编曲和制作", "完成 3 首原创作品"] },
          { phase: `第 ${w*4+1}-${w*5} 周：作品与舞台`, duration: `${w} 周`, goal: "积累演出和作品", tasks: ["录制 5 首作品 Demo", "参加 1 次演出或比赛", "建立个人音乐品牌"] },
        ],
      };
    },
  },
  // 电商运营
  {
    id: "ecommerce",
    title: "电商运营",
    brief: "用数据和策略驱动线上销售增长",
    pitch: "适合关注数据、喜欢折腾流量和转化的人",
    match: ["电商", "电商运营", "淘宝", "天猫", "京东", "拼多多", "亚马逊", "跨境电商", "shopee"],
    keywords: ["电商", "淘宝", "天猫", "京东", "拼多多", "亚马逊", "跨境", "shopee", "店铺", "商品", "流量", "转化", "roi", "投产", "选品", "供应链", "直播", "私域", "crm"],
    interests: ["business", "analysis", "tech"],
    preferences: ["analytical", "teamwork"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      return {
        summary: "转向电商运营需要建立选品、流量获取、数据分析和店铺管理四大核心能力",
        skills: [
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成选品分析并搭建稳定供应链，选品有数据支撑",
            projects: ["分析 20 个爆款并输出选品报告", "为 1 个店铺完成选品和供应商对接"],
            resources: ["《电商运营》", "生意参谋 / 数据雷达", "B站 电商选品教程"],
          }), name: "选品与供应链", gap: "好产品是电商的基础", suggestion: "学习选品方法论，分析 20 个爆款" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立运营店铺流量渠道，掌握直通车、推荐和搜索优化",
            projects: ["实操 1 个店铺的直通车投放", "完成 1 次活动策划并执行"],
            resources: ["淘宝大学官方课程", "B站 直通车教程", "《电商流量运营》"],
          }), name: "流量获取", gap: "SEO / 直通车 / 推荐", suggestion: "学习各平台流量机制，做 1 个店铺实操" },
          { ...skillLevel(1, 4, "core", {
            standard: "能用数据驱动运营决策，熟练进行 ROI、漏斗和 AB 测试分析",
            projects: ["为 1 个店铺搭建完整数据看板", "完成 1 份店铺运营诊断报告"],
            resources: ["《数据分析思维》", "生意参谋官方教程", "B站 电商数据分析"],
          }), name: "数据分析", gap: "用数据驱动运营决策", suggestion: "学习 ROI 计算、漏斗分析、AB 测试" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能独立完成商品详情页的视觉策划和文案撰写",
            projects: ["为 5 个商品设计详情页并撰写文案", "拍摄并优化 1 组商品主图"],
            resources: ["《文案训练手册》", "B站 电商视觉教程", "花瓣网 参考素材"],
          }), name: "视觉与文案", gap: "商品详情页是核心", suggestion: "学习商品拍摄和文案撰写" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能独立策划并执行 1 场直播带货，掌握话术和转化技巧",
            projects: ["策划并执行 1 场直播带货", "搭建 1 个直播间并完成设备调试"],
            resources: ["抖音电商学院", "B站 直播运营教程", "《直播带货实战》"],
          }), name: "直播电商", gap: "当前最大增量", suggestion: "学习直播话术和直播间运营" },
        ],
        roadmap: [
          { phase: `第 1-${w} 周：电商认知`, duration: `${w} 周`, goal: "了解电商全貌", tasks: ["阅读《电商运营》", "分析 5 个成功店铺", "注册 1 个店铺实操"] },
          { phase: `第 ${w+1}-${w*3} 周：运营实战`, duration: `${w*2} 周`, goal: "掌握核心运营技能", tasks: ["学习选品和上架", "学习直通车/推荐算法", "做 1 次活动策划"] },
          { phase: `第 ${w*3+1}-${w*5} 周：数据与增长`, duration: `${w*2} 周`, goal: "数据驱动增长", tasks: ["学习 ROI 分析和漏斗优化", "尝试直播或跨境", "整理运营案例"] },
        ],
      };
    },
  },
  // 服装 / 纺织设计
  {
    id: "fashion-designer",
    title: "服装 / 纺织设计师",
    brief: "从面料到成衣的创意设计与产品开发",
    pitch: "适合有审美、关注时尚潮流、喜欢动手做衣服的人",
    match: ["服装", "纺织", "服装设计", "时装", "面料", "时尚"],
    keywords: ["服装", "纺织", "面料", "时装", "时尚", "设计", "打版", "立体裁剪", "缝纫", "cad", "illustrator", "ps", "色彩", "面料", "图案", "品牌", "搭配"],
    interests: ["design", "creative", "build"],
    preferences: ["creative", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isFashion = /服装|纺织|设计|时尚/.test(major);
      return {
        summary: isFashion
          ? `你已有${major}基础，需在品牌化、数字化设计和产业化能力上继续深入`
          : `从${major}转向服装/纺织设计需要补齐设计基础、面料知识和制版技能`,
        skills: [
          { ...skillLevel(isFashion ? 3 : 1, 4, "core", {
            standard: "能独立完成从灵感调研到设计草图的全流程，作品具有个人风格",
            projects: ["完成 5 个系列设计草图", "做 1 个完整灵感调研册（Mood Board）"],
            resources: ["《服装设计基础》", "WGSN 时尚趋势平台", "B站 服装设计教程"],
          }), name: "服装设计", gap: "从灵感到成衣", suggestion: "学习设计流程，完成 5 个系列设计" },
          { ...skillLevel(1, 4, "core", {
            standard: "能独立完成平面打版和立体裁剪，制作出合身的样衣",
            projects: ["完成 10 件样衣制作", "为 1 个系列做完整打版"],
            resources: ["《服装打版教程》", "B站 立体裁剪教学", "服装制版 CAD 软件"],
          }), name: "打版与立体裁剪", gap: "把设计变成实物的关键", suggestion: "学习平面打版和立体裁剪，做 10 件样衣" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握常见面料的特性和适用场景，能根据设计选对面料",
            projects: ["建立 50 种面料样品库", "为 1 个系列做面料选型方案"],
            resources: ["《面料大全》", "B站 面料知识教程", "面料市场实地调研"],
          }), name: "面料与纺织", gap: "面料决定服装质感", suggestion: "学习面料知识，建立面料库" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能使用 CAD 和 CLO 3D 完成数字化设计和虚拟试衣",
            projects: ["用 CLO 3D 完成 3 套虚拟试衣", "用 Illustrator 完成 5 张款式图"],
            resources: ["CLO 3D 官方教程", "B站 服装 CAD 教程", "Adobe Illustrator 官方课程"],
          }), name: "数字化设计", gap: "CAD / Illustrator / CLO 3D", suggestion: "学习服装 CAD 和 3D 虚拟试衣" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解品牌运营和时尚营销，能为个人品牌做基础规划",
            projects: ["为个人品牌做 1 份定位和营销方案", "运营 1 个社交媒体账号展示作品"],
            resources: ["《时尚品牌管理》", "B站 时尚博主运营", "小红书 时尚账号案例"],
          }), name: "品牌与营销", gap: "商业化能力", suggestion: "学习品牌运营和时尚营销" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：设计基础`, duration: `${w*2} 周`, goal: "建立服装设计能力", tasks: ["学习设计原理和色彩", "学习面料知识", "完成 5 个设计草图"] },
          { phase: `第 ${w*2+1}-${w*4} 周：制版与工艺`, duration: `${w*2} 周`, goal: "掌握打版和制作", tasks: ["学习平面打版", "做 10 件样衣", "学习立体裁剪"] },
          { phase: `第 ${w*4+1}-${w*5} 周：作品集`, duration: `${w} 周`, goal: "完成可展示的作品", tasks: ["完成 1 个完整系列", "拍摄 Lookbook", "参加设计比赛"] },
        ],
      };
    },
  },
  // 地质 / 矿业工程师
  {
    id: "geologist",
    title: "地质 / 矿业工程师",
    brief: "探索地球资源与工程地质安全",
    pitch: "适合对地球科学有好奇心、不怕吃苦、愿意野外工作的人",
    match: ["地质", "矿业", "采矿", "矿产", "岩土", "勘察", "地球物理", "地球化学"],
    keywords: ["地质", "矿物", "岩石", "矿床", "勘察", "钻探", "岩土", "地震", "地层", "构造", "测绘", "gis", "遥感", "采矿", "选矿", "爆破", "安全"],
    interests: ["research", "tech", "build"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isGeo = /地质|矿|地球|岩土/.test(major);
      return {
        summary: isGeo
          ? `你已有${major}基础，需在工程应用、数字化勘察和资源评估上继续深入`
          : `从${major}转向地质/矿业需要补齐矿物学、构造地质和工程地质基础`,
        skills: [
          { ...skillLevel(isGeo ? 3 : 1, 4, "core", {
            standard: "掌握矿物学、岩石学和构造地质学，能独立完成野外岩石识别",
            projects: ["整理 50 种矿物岩石标本", "完成 3 次野外地质填图"],
            resources: ["《地质学基础》", "中国大学 MOOC 地质学课程", "B站 地质学教程"],
          }), name: "地质学基础", gap: "矿物岩石地层构造", suggestion: "学习矿物学、岩石学、构造地质学" },
          { ...skillLevel(1, 4, "core", {
            standard: "能参与工程地质勘察项目，掌握勘察规范和报告编写",
            projects: ["参与 1 个野外勘察项目", "编写 1 份勘察报告"],
            resources: ["《工程地质手册》", "GB 50021 岩土工程勘察规范", "B站 工程勘察教程"],
          }), name: "工程地质勘察", gap: "工程建设的先决条件", suggestion: "学习勘察规范，参与 1 个野外勘察项目" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握矿床学和储量估算方法，能参与矿产资源评估",
            projects: ["完成 1 个矿床案例分析", "用软件估算 1 个矿体储量"],
            resources: ["《矿床学》", "B站 矿产勘查教程", "DIMINE / Surpac 软件"],
          }), name: "矿产资源评估", gap: "矿业的商业核心", suggestion: "学习矿床学和储量估算方法" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能用 ArcGIS / QGIS 处理地质数据并制作地质图件",
            projects: ["用 ArcGIS 制作 3 张地质专题图", "完成 1 个空间分析项目"],
            resources: ["ArcGIS 官方教程", "QGIS 官方文档", "B站 GIS 教程"],
          }), name: "GIS 与遥感", gap: "数字化勘察工具", suggestion: "学习 ArcGIS / QGIS 处理地质数据" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解矿产品市场和投资分析，能做基础矿业经济评估",
            projects: ["分析 1 个矿产品的市场行情", "为 1 个矿业项目做经济评估"],
            resources: ["《矿业经济学》", "B站 矿业投资教程", "S&P Global 商品数据"],
          }), name: "矿业经济", gap: "矿产的商业价值评估", suggestion: "了解矿产品市场和投资分析" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：地质基础`, duration: `${w*2} 周`, goal: "建立地质学框架", tasks: ["学习矿物岩石学", "学习构造地质学", "野外观磨 3 次"] },
          { phase: `第 ${w*2+1}-${w*4} 周：勘察与应用`, duration: `${w*2} 周`, goal: "掌握勘察技能", tasks: ["学习工程勘察规范", "学习 GIS 地质制图", "参与 1 个勘察项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累经验", tasks: ["在矿业或勘察单位实习", "备考注册岩土工程师", "准备面试"] },
        ],
      };
    },
  },
  // 测绘工程师
  {
    id: "surveyor",
    title: "测绘工程师",
    brief: "用空间数据丈量和描绘地球表面",
    pitch: "适合喜欢精确测量、关注空间数据、不怕户外工作的人",
    match: ["测绘", "测量", "遥感", "地理信息", "gis", "gnss", "摄影测量"],
    keywords: ["测绘", "测量", "遥感", "地理", "gis", "gnss", "gps", "无人机", "航测", "地形图", "坐标", "制图", "arcgis", "qgis", "空间分析", "三维", "点云"],
    interests: ["tech", "build", "analysis"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isSurvey = /测绘|测量|遥感|地理/.test(major);
      return {
        summary: isSurvey
          ? `你已有${major}基础，需在无人机航测、三维建模和空间大数据应用上继续深入`
          : `从${major}转向测绘需要补齐测量学、制图和 GIS 基础`,
        skills: [
          { ...skillLevel(isSurvey ? 3 : 1, 4, "core", {
            standard: "能独立操作全站仪/GNSS/RTK 完成外业测量和内业计算",
            projects: ["完成 5 次实测任务", "做 1 个控制网布设项目"],
            resources: ["《测量学》", "B站 测量学教程", "全站仪/GNSS 厂商操作手册"],
          }), name: "测量学与仪器", gap: "测绘的基本功", suggestion: "学习全站仪/GNSS/RTK 操作，完成 5 次实测" },
          { ...skillLevel(1, 4, "core", {
            standard: "能熟练使用 ArcGIS / QGIS 完成空间数据处理和分析",
            projects: ["完成 3 个空间分析项目", "制作 1 套专题地图"],
            resources: ["ArcGIS 官方教程", "QGIS 官方文档", "B站 GIS 空间分析教程"],
          }), name: "GIS 空间分析", gap: "空间数据处理核心", suggestion: "学习 ArcGIS / QGIS，完成 3 个空间分析项目" },
          { ...skillLevel(1, 3, "core", {
            standard: "能独立完成无人机航测飞行和影像处理，输出成果图",
            projects: ["完成 1 个无人机航测项目", "用 Pix4D/大疆智图 处理 1 组航测数据"],
            resources: ["大疆无人机官方教程", "B站 无人机航测教程", "Pix4D 官方文档"],
          }), name: "无人机航测", gap: "当前行业主流", suggestion: "学习无人机飞行和影像处理软件" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能用 ENVI / ERDAS 完成遥感影像处理和分类",
            projects: ["完成 1 个遥感影像分类项目", "做 1 个变化检测分析"],
            resources: ["ENVI 官方教程", "B站 遥感教程", "《遥感数字图像处理》"],
          }), name: "遥感与影像处理", gap: "大范围数据获取", suggestion: "学习 ENVI / ERDAS 遥感影像处理" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "能用 ContextCapture / TerraSolid 完成三维建模和点云处理",
            projects: ["用 ContextCapture 做 1 个三维建模", "处理 1 组点云数据"],
            resources: ["ContextCapture 官方教程", "B站 三维建模教程", "TerraSolid 官方文档"],
          }), name: "三维建模与点云", gap: "数字孪生趋势", suggestion: "学习 ContextCapture / TerraSolid" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：测量基础`, duration: `${w*2} 周`, goal: "建立测量学知识体系", tasks: ["学习测量学原理", "练习仪器操作", "学习制图基础"] },
          { phase: `第 ${w*2+1}-${w*4} 周：GIS 与航测`, duration: `${w*2} 周`, goal: "掌握数字化工具", tasks: ["学习 ArcGIS 空间分析", "学习无人机航测", "完成 1 个完整测图项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：项目实践`, duration: `${w} 周`, goal: "积累工程经验", tasks: ["参与 1 个测绘项目", "备考注册测绘师", "准备面试"] },
        ],
      };
    },
  },
  // 船舶 / 海事工程师
  {
    id: "marine-engineer",
    title: "船舶 / 海事工程师",
    brief: "设计建造船舶与管理海洋工程",
    pitch: "适合对海洋有热情、关注大型装备设计制造的人",
    match: ["船舶", "海事", "造船", "轮机", "海洋工程", "港口"],
    keywords: ["船舶", "轮机", "海洋", "造船", "港口", "结构", "流体", "推进", "稳性", "cad", "有限元", "焊接", "涂装", "系泊", "钻井", "管道", "动力"],
    interests: ["tech", "build", "research"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isMarine = /船舶|轮机|海洋|海事/.test(major);
      return {
        summary: isMarine
          ? `你已有${major}基础，需在绿色船舶、智能航运和深海工程上继续深入`
          : `从${major}转向船舶/海事需要补齐流体力学、结构设计和轮机基础`,
        skills: [
          { ...skillLevel(isMarine ? 3 : 1, 4, "core", {
            standard: "掌握船舶静力学和动力学，能完成 1 个船型设计",
            projects: ["用 CAD 完成 1 个船型设计", "做 1 个船舶稳性计算报告"],
            resources: ["《船舶设计原理》", "中国大学 MOOC 船舶设计课程", "B站 船舶工程教程"],
          }), name: "船舶设计原理", gap: "浮力/稳性/阻力", suggestion: "学习船舶静力学和动力学，完成 1 个船型设计" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握船体结构和焊接工艺，能读懂船体图纸",
            projects: ["绘制 1 套船体结构图", "参与 1 个船体建造项目"],
            resources: ["《船体结构》", "B站 船舶建造教程", "船级社规范文档"],
          }), name: "船舶结构与建造", gap: "从图纸到实物", suggestion: "学习船体结构和焊接工艺" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握柴油机、推进器和辅助系统的工作原理和选型",
            projects: ["完成 1 个轮机系统选型方案", "做 1 个船舶动力系统分析报告"],
            resources: ["《船舶轮机学》", "B站 轮机教程", "MAN Energy Solutions 技术文档"],
          }), name: "轮机与动力系统", gap: "船舶的心脏", suggestion: "学习柴油机、推进器和辅助系统" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "了解海洋平台系泊和海底管道设计的基本原理",
            projects: ["完成 1 个海洋平台系泊分析", "做 1 个海底管道设计案例"],
            resources: ["《海洋工程学》", "B站 海洋工程教程", "DNV 海洋工程规范"],
          }), name: "海洋工程", gap: "深海装备方向", suggestion: "了解平台系泊和海底管道设计" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解自主航行和数字孪生技术在航运中的应用",
            projects: ["调研 1 个无人船项目案例", "做 1 份数字孪生技术应用方案"],
            resources: ["《智能船舶》", "B站 智能航运教程", "IMO 自主航行船舶文档"],
          }), name: "智能航运", gap: "无人船趋势", suggestion: "了解自主航行和数字孪生技术" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：力学与设计基础`, duration: `${w*2} 周`, goal: "建立船舶设计能力", tasks: ["学习流体力学和结构力学", "学习船舶设计原理", "用 CAD 建模 1 个船型"] },
          { phase: `第 ${w*2+1}-${w*4} 周：结构与轮机`, duration: `${w*2} 周`, goal: "掌握建造和动力知识", tasks: ["学习船体结构和建造", "学习轮机系统", "参与 1 个设计项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累工程经验", tasks: ["在船厂或设计院实习", "了解船级社规范", "准备面试"] },
        ],
      };
    },
  },
  // 档案 / 图书情报 / 信息管理
  {
    id: "information-manager",
    title: "档案 / 图书情报 / 信息管理",
    brief: "用专业方法组织、保存和提供知识服务",
    pitch: "适合细心、有条理、关注知识组织和信息服务的人",
    match: ["档案", "图书", "情报", "信息管理", "图书馆", "知识管理"],
    keywords: ["档案", "图书", "情报", "信息", "文献", "分类", "编目", "检索", "数据库", "元数据", "知识管理", "数字化", "保护", "修复", "参考咨询"],
    interests: ["analysis", "research", "helping"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isInfo = /档案|图书|情报|信息/.test(major);
      return {
        summary: isInfo
          ? `你已有${major}基础，需在数字化转型、知识服务和数据分析上继续深入`
          : `从${major}转向信息管理需要建立信息组织、检索和用户服务能力`,
        skills: [
          { ...skillLevel(isInfo ? 3 : 1, 4, "core", {
            standard: "掌握分类法和编目规则，能独立完成文献编目和分类标引",
            projects: ["完成 50 条文献编目", "为 1 个小型数据库设计分类体系"],
            resources: ["《信息组织》", "中国图书馆分类法", "B站 信息组织教程"],
          }), name: "信息组织与编目", gap: "知识管理的核心", suggestion: "学习分类法和编目规则，完成 50 条编目" },
          { ...skillLevel(1, 4, "core", {
            standard: "能熟练使用布尔检索、引文分析和各类数据库完成信息检索",
            projects: ["完成 10 个复杂检索课题", "做 1 份引文分析报告"],
            resources: ["《信息检索》", "CNKI / Web of Science 数据库", "B站 信息检索教程"],
          }), name: "信息检索", gap: "高效找到所需信息", suggestion: "学习布尔检索、引文分析、数据库使用" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握数字化扫描和档案修复技术，能参与数字化项目",
            projects: ["完成 1 批档案数字化扫描", "参与 1 个档案修复项目"],
            resources: ["《档案保护技术学》", "B站 档案数字化教程", "国家档案局技术规范"],
          }), name: "数字化与保护", gap: "文化遗产数字化", suggestion: "学习数字化扫描和档案修复技术" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能使用 SQL 基础和档案管理系统完成数据管理",
            projects: ["用 SQL 完成 1 个数据查询项目", "搭建 1 个小型档案管理系统"],
            resources: ["《SQL 必知必会》", "B站 SQL 教程", "档案管理系统厂商文档"],
          }), name: "数据库与系统", gap: "信息化的工具", suggestion: "学习 SQL 基础和档案管理系统" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解知识图谱和语义检索的基本概念和应用场景",
            projects: ["调研 1 个知识图谱应用案例", "用 Neo4j 搭建 1 个小型知识图谱"],
            resources: ["《知识图谱方法与实践》", "B站 知识图谱教程", "Neo4j 官方教程"],
          }), name: "知识图谱", gap: "智能检索趋势", suggestion: "了解知识图谱和语义检索概念" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：信息科学基础`, duration: `${w*2} 周`, goal: "建立专业知识体系", tasks: ["学习信息组织原理", "学习编目和分类法", "了解数字档案馆/图书馆"] },
          { phase: `第 ${w*2+1}-${w*4} 周：数字化与检索`, duration: `${w*2} 周`, goal: "掌握数字化工具", tasks: ["学习数据库和检索系统", "学习数字化保护技术", "完成 1 个信息组织项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：实践与认证`, duration: `${w} 周`, goal: "积累工作经验", tasks: ["在档案馆或图书馆实习", "备考档案专业技术资格", "准备面试"] },
        ],
      };
    },
  },
  // 保险 / 精算
  {
    id: "actuary",
    title: "保险 / 精算师",
    brief: "用数学模型评估风险与定价保险产品",
    pitch: "适合数理基础强、严谨细致、关注金融风险的人",
    match: ["精算", "保险", "风控", "核保", "理赔"],
    keywords: ["精算", "保险", "概率", "统计", "风控", "核保", "理赔", "数学", "建模", "excel", "python", "r", "sql", "寿险", "财险", "准备金", "定价"],
    interests: ["analysis", "finance", "logic"],
    preferences: ["analytical", "independent"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isAct = /精算|保险|统计|数学/.test(major);
      return {
        summary: isAct
          ? `你已有${major}基础，需在精算建模、产品创新和监管合规上继续深入`
          : `从${major}转向保险/精算需要补齐概率统计、金融学和精算模型`,
        skills: [
          { ...skillLevel(isAct ? 3 : 1, 4, "core", {
            standard: "掌握概率论、随机过程和统计推断，能解决精算数学问题",
            projects: ["完成 50 道精算考试练习题", "用概率模型分析 1 个实际风险案例"],
            resources: ["《概率论与数理统计》陈希孺", "SOA 考试官方教材", "B站 概率论教程"],
          }), name: "概率论与数理统计", gap: "精算的数学基础", suggestion: "系统学习概率论、随机过程和统计推断" },
          { ...skillLevel(1, 4, "core", {
            standard: "掌握寿险/非寿险精算模型，能独立完成定价和准备金计算",
            projects: ["完成 3 个产品定价练习", "用 Excel/Python 做 1 个准备金评估"],
            resources: ["《精算数学》", "中国精算师考试教材", "B站 精算模型教程"],
          }), name: "精算模型", gap: "定价和准备金核心", suggestion: "学习寿险/非寿险精算模型，完成 3 个定价练习" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握偿二代体系和 IFRS 17，能进行偿付能力评估",
            projects: ["分析 1 家保险公司的偿付能力报告", "做 1 份 IFRS 17 案例分析"],
            resources: ["《保险公司偿付能力管理规定》", "IFRS 17 官方准则", "B站 风险管理教程"],
          }), name: "风险管理与合规", gap: "偿付能力监管", suggestion: "学习偿二代体系和 IFRS 17" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能用 Python / R / SAS 处理精算数据和建模",
            projects: ["用 Python 做 1 个损失分布拟合", "用 R 完成 1 个精算数据分析项目"],
            resources: ["《Python for Actuarial Analysis》", "B站 Python 数据分析", "R 语言官方教程"],
          }), name: "数据分析编程", gap: "精算的数字化工具", suggestion: "学习 Python / R / SAS 处理精算数据" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "了解 AI 定价、UBI 和嵌入式保险等保险科技趋势",
            projects: ["调研 1 个保险科技应用案例", "做 1 份 AI 定价方案设计"],
            resources: ["《保险科技》", "B站 保险科技教程", "中国保险行业协会报告"],
          }), name: "保险科技", gap: "行业变革方向", suggestion: "了解 AI 定价、UBI 和嵌入式保险" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：数学基础`, duration: `${w*2} 周`, goal: "建立精算数学基础", tasks: ["学习概率论和随机过程", "学习利息理论和生存模型", "做 50 道精算考试练习题"] },
          { phase: `第 ${w*2+1}-${w*4} 周：精算模型`, duration: `${w*2} 周`, goal: "掌握定价和准备金", tasks: ["学习损失分布和风险模型", "学习定价方法", "用 Excel/Python 做 1 个定价项目"] },
          { phase: `第 ${w*4+1}-${w*5} 周：认证与就业`, duration: `${w} 周`, goal: "获取精算资格", tasks: ["备考 SOA / 中国精算师", "在保险公司实习", "准备面试"] },
        ],
      };
    },
  },
  // 工业设计
  {
    id: "industrial-designer",
    title: "工业设计师",
    brief: "用设计思维将功能、美学和人因工程融合到产品中",
    pitch: "适合有审美、关注用户体验、喜欢动手做产品的人",
    match: ["工业设计", "产品设计", "交互设计", "cmf"],
    keywords: ["工业设计", "产品", "设计", "人因", "cmf", "手绘", "建模", "rhino", "keyshot", "solidworks", "ps", "ai", "原型", "材料", "工艺", "用户研究"],
    interests: ["design", "creative", "build"],
    preferences: ["creative", "analytical"],
    build: ({ major, weeklyHours }) => {
      const w = phaseDuration(weeklyHours);
      const isDes = /设计|工业|产品/.test(major);
      return {
        summary: isDes
          ? `你已有${major}基础，需在数字化设计、材料工艺和商业思维上继续深入`
          : `从${major}转向工业设计需要建立设计思维、手绘和建模能力`,
        skills: [
          { ...skillLevel(isDes ? 3 : 1, 4, "core", {
            standard: "能独立运用设计思维流程完成设计挑战，方案有洞察和可行性",
            projects: ["完成 3 个设计挑战项目", "做 1 个完整用户调研并输出洞察报告"],
            resources: ["《设计思维》IDEO", "B站 设计思维教程", "IDEO Design Kit"],
          }), name: "设计思维与方法", gap: "发现并解决问题的能力", suggestion: "学习设计思维流程，完成 3 个设计挑战" },
          { ...skillLevel(1, 4, "core", {
            standard: "能用手绘和 Rhino 建模流畅表达设计想法，达到专业表现水平",
            projects: ["每天手绘 5 个方案并整理成册", "用 Rhino 完成 3 个产品建模"],
            resources: ["《产品手绘教程》", "B站 Rhino 建模教程", "Rhino 官方文档"],
          }), name: "手绘与建模", gap: "表达设计的核心技能", suggestion: "每天手绘 5 个方案，学习 Rhino 建模" },
          { ...skillLevel(1, 3, "core", {
            standard: "掌握注塑、冲压、CNC 等常见工艺，能根据设计选对工艺",
            projects: ["整理 1 份常见工艺手册", "为 1 个产品设计完整工艺方案"],
            resources: ["《材料与工艺》", "B站 制造工艺教程", "工业设计师材料库网站"],
          }), name: "材料与制造工艺", gap: "设计落地的基础", suggestion: "学习注塑、冲压、CNC 等常见工艺" },
          { ...skillLevel(1, 3, "auxiliary", {
            standard: "能用 Keyshot / V-Ray 完成高质量产品渲染图",
            projects: ["完成 10 张高质量产品效果图", "为 1 个产品做完整渲染展示"],
            resources: ["Keyshot 官方教程", "B站 Keyshot 渲染教程", "《产品渲染手册》"],
          }), name: "渲染与展示", gap: "Keyshot / V-Ray", suggestion: "学习产品渲染，完成 10 张高质量效果图" },
          { ...skillLevel(1, 2, "bonus", {
            standard: "掌握用户访谈和可用性测试方法，能输出有价值的用户洞察",
            projects: ["完成 1 次用户访谈并输出报告", "做 1 次产品可用性测试"],
            resources: ["《用户研究方法》", "B站 用户研究教程", "NN/g 用户体验文章"],
          }), name: "用户研究", gap: "以用户为中心的设计", suggestion: "学习用户访谈和可用性测试方法" },
        ],
        roadmap: [
          { phase: `第 1-${w*2} 周：设计基础`, duration: `${w*2} 周`, goal: "建立设计能力", tasks: ["学习设计史和设计思维", "每天手绘 5 个方案", "学习 Rhino 建模"] },
          { phase: `第 ${w*2+1}-${w*4} 周：材料与工艺`, duration: `${w*2} 周`, goal: "掌握制造知识", tasks: ["学习常见材料和工艺", "学习渲染和展示", "完成 1 个完整产品设计"] },
          { phase: `第 ${w*4+1}-${w*5} 周：作品集`, duration: `${w} 周`, goal: "准备面试作品", tasks: ["完成 3 个完整设计项目", "建立作品集", "参加设计竞赛"] },
        ],
      };
    },
  },
];

// 通用兜底
export function genericFallback({ major, targetRole, weeklyHours }: {
  major: string; targetRole: string; weeklyHours: string;
}) {
  const w = phaseDuration(weeklyHours);
  return {
    summary: `从${major}转向${targetRole}是一个跨度较大的转型，需要系统补齐目标岗位的核心能力`,
    skills: [
      {
        name: `${targetRole}专业知识`,
        category: "core" as const,
        currentLevel: 1,
        targetLevel: 4,
        gap: "缺乏系统化的专业基础",
        suggestion: `阅读 ${targetRole} 方向的 3-5 本经典书籍，建立知识框架`,
        standard: "能系统阐述专业核心概念和关键方法论",
        projects: [`阅读 ${targetRole} 领域 3 本经典书籍并输出读书笔记`, `整理 ${targetRole} 知识图谱`],
        resources: [`知乎/B站搜索"${targetRole} 入门"`, "豆瓣/Goodreads 找高分书籍", "行业公众号/播客"],
      },
      {
        name: "行业认知",
        category: "core" as const,
        currentLevel: 1,
        targetLevel: 3,
        gap: "对行业现状和发展趋势了解不足",
        suggestion: "阅读 10 份行业报告，关注 20 个行业 KOL",
        standard: "能清晰描述行业格局、头部企业和未来趋势",
        projects: ["阅读 10 份行业报告（艾瑞/易观/麦肯锡）", "关注 20 个行业 KOL，每周总结 1 条洞察"],
        resources: ["艾瑞咨询/易观分析", "36氪/虎嗅/晚点LatePost", "LinkedIn 行业动态"],
      },
      {
        name: "沟通表达",
        category: "auxiliary" as const,
        currentLevel: 2,
        targetLevel: 3,
        gap: "影响职业发展的核心软技能",
        suggestion: "加入读书会/演讲俱乐部，每周练习 1 次公开表达",
        standard: "能自信地进行 5 分钟以上的口头表达，逻辑清晰、有感染力",
        projects: ["参加 1 次演讲俱乐部活动", "每周做 1 次 5 分钟主题分享"],
        resources: ["《金字塔原理》", "Toastmasters 演讲俱乐部", "播客：沟通表达类"],
      },
      {
        name: "信息检索",
        category: "auxiliary" as const,
        currentLevel: 2,
        targetLevel: 3,
        gap: "高效学习的前提",
        suggestion: "学习高级搜索技巧，建立个人知识管理系统",
        standard: "能快速找到高质量信息源，建立个人知识库",
        projects: ["学习 Google/百度高级搜索技巧", "用 Notion/Obsidian 建立知识库"],
        resources: ["Google 高级搜索教程", "《打造第二大脑》", "Notion 官方教程"],
      },
      {
        name: "英语能力",
        category: "auxiliary" as const,
        currentLevel: 2,
        targetLevel: 3,
        gap: "加分项但越来越重要",
        suggestion: "每天 30 分钟英语学习（听力+阅读）",
        standard: "能阅读英文文章、听懂英文视频，词汇量 5000+",
        projects: ["每天 30 分钟英语学习（听力+阅读）", "订阅 1 个英文 Newsletter"],
        resources: ["多邻国/扇贝单词", "VOA/BBC Learning English", "The Economist/WSJ"],
      },
      {
        name: "项目管理",
        category: "bonus" as const,
        currentLevel: 1,
        targetLevel: 2,
        gap: "能独立推动事情的能力",
        suggestion: "学习敏捷方法，主导 1 个完整项目",
        standard: "能独立推动一个小型项目从启动到完成",
        projects: ["学习敏捷/看板方法", "主导 1 个完整项目（课程/实习/社团）"],
        resources: ["《敏捷项目管理》", "Notion 项目模板", "播客：项目管理类"],
      },
    ],
    roadmap: [
      { phase: `第 1-${w} 周：行业认知建立`, duration: `${w} 周`, goal: `了解 ${targetRole} 行业全貌`, tasks: [`阅读 ${targetRole} 行业 3 本入门书籍`, "访谈 3-5 位行业从业者", "整理行业知识地图"] },
      { phase: `第 ${w+1}-${w*3} 周：核心能力补齐`, duration: `${w*2} 周`, goal: "补齐核心技能", tasks: ["根据目标岗位选择 1 门系统课程", "完成 30+ 小时刻意练习", "每周 1 次学习复盘"] },
      { phase: `第 ${w*3+1}-${w*4} 周：项目实战`, duration: `${w} 周`, goal: "完成可展示的项目", tasks: ["选择一个真实场景做项目", "输出完整方案/作品", "整理成作品集"] },
      { phase: `第 ${w*4+1}-${w*5} 周：求职准备`, duration: `${w} 周`, goal: "成功拿到 offer", tasks: ["整理简历和自我介绍", "模拟面试 5 次", "投递 20+ 目标岗位"] },
    ],
  };
}

// 根据目标岗位匹配模板
export function pickTemplate(targetRole: string, major: string, weeklyHours: string): GenerateResult {
  const role = targetRole.toLowerCase();
  for (const tpl of TEMPLATES) {
    if (tpl.match.some((kw) => role.includes(kw))) {
      return tpl.build({ major, weeklyHours });
    }
  }
  return genericFallback({ major, targetRole, weeklyHours });
}
