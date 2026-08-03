// ============================================================
// 技能迁移适配库 Skill Transfer Library
// 参考数据：
//   - O*NET OnLine (Skills & Knowledge 分类)
//   - ISCO-08 国际职业分类的能力维度
//   - GB/T 6565-2015《职业分类与代码》能力要求
//   - 国内主流招聘平台(拉勾/猎聘/前程无忧)高频技能关键词
//
// 覆盖全部 58 个岗位，共 70+ 项技能，按 6 大维度分类：
//   1. 信息技术与编程(18项)
//   2. 数据分析与工具(12项)
//   3. 商业运营与营销(12项)
//   4. 工程与制造(12项)
//   5. 医疗健康与生命科学(10项)
//   6. 通用能力与创意设计(12项)
//
// 使用方法：
//   1. parseSkillsFromInput(text) —— 从"掌握的技能"、"其他信息"文本中提取命中的技能
//   2. matchJobsBySkills(skills) —— 根据技能列表匹配可迁移岗位
// ============================================================

// ============ 6.1 技能 → 行业领域匹配权重（用于岗位定位） ============
// 每个技能标记对应的「岗位覆盖范围」：high=该领域核心技能、medium=交叉技能、low=边缘

export type SkillDomain =
  | "计算机/互联网"    // 开发/算法/产品/运营/设计
  | "工程技术"          // 机械/电气/土木/化工/材料/航空/船舶
  | "商业/金融"        // 财务/咨询/销售/供应链/保险/HR
  | "医疗健康"          // 医生/护理/药剂/康复/心理/兽医
  | "科研教育"          // 教师/科研/农业/食品/环境
  | "文化创意"          // 传媒/艺术/影视/音乐/服装/建筑/工业设计
  | "公共服务"          // 公务员/社工/法务/档案/图书情报
  | "酒店/旅游/电商";  // 酒店/电商/翻译/旅游

export type SkillEntry = {
  aliases: string[];                 // 同义词/别名/缩写（全部小写/半角后匹配）
  domains: Partial<Record<SkillDomain, "high" | "medium" | "low">>;
  // 该技能在每个岗位的迁移度（只保留 high/medium，low 的不写）
  // 空对象 = 该技能是通用型，按 domain 打分
  specificJobs?: Partial<Record<string, "高" | "中">>;
  // 典型迁移场景模板（按岗位名 key；没写的用领域通用描述）
  scenarios?: Partial<Record<string, string>>;
};

// ============================================================
// 1. 信息技术与编程
// ============================================================
export const LIBRARY_SKILLS: Record<string, SkillEntry> = {
  // ---- 编程语言 ----
  Python: {
    aliases: ["python", "py", "python3", "python编程"],
    domains: { "计算机/互联网": "high", "工程技术": "medium", "医疗健康": "medium", "科研教育": "medium", "商业/金融": "medium" },
    specificJobs: {
      "AI工程师": "高", "数据分析师": "高", "后端开发工程师": "高", "生物医药/生物信息研发": "高",
      "科研人员/科学家": "中", "财务分析师": "中", "保险/精算师": "中", "网络安全工程师": "中",
      "嵌入式开发工程师": "中", "咨询顾问": "中",
    },
    scenarios: {
      "数据分析师": "Python数据处理能力（pandas/numpy）是数据分析师的核心工具栈",
      "AI工程师": "Python是深度学习框架(TensorFlow/PyTorch)的标准语言",
      "生物医药/生物信息研发": "Python生信分析(Biopython/scikit-bio)是现代生物研发的必备能力",
    },
  },
  Java: {
    aliases: ["java", "spring", "springboot", "java开发"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "后端开发工程师": "高", "芯片/半导体工程师": "中" },
    scenarios: {
      "后端开发工程师": "Java/Spring 是国内后端开发的主流技术栈，经验可以直接复用",
    },
  },
  JavaScript: {
    aliases: ["javascript", "js", "ts", "typescript", "nodejs", "node.js"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "前端开发工程师": "高", "后端开发工程师": "中", "游戏开发/设计师": "中" },
  },
  C: {
    aliases: ["c语言", "c语言编程", "c编程"],
    domains: { "计算机/互联网": "high", "工程技术": "high" },
    specificJobs: { "嵌入式开发工程师": "高", "后端开发工程师": "中", "芯片/半导体工程师": "中", "航空航天工程师": "中" },
    scenarios: {
      "嵌入式开发工程师": "C语言是嵌入式/单片机开发的标准语言",
    },
  },
  "C++": {
    aliases: ["c++", "cpp", "c加加"],
    domains: { "计算机/互联网": "high", "工程技术": "high" },
    specificJobs: { "嵌入式开发工程师": "高", "后端开发工程师": "中", "游戏开发/设计师": "中", "芯片/半导体工程师": "中" },
  },
  Go: {
    aliases: ["go", "golang", "go语言"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "后端开发工程师": "高", "网络安全工程师": "中" },
  },
  SQL: {
    aliases: ["sql", "sql查询", "mysql", "postgresql"],
    domains: { "计算机/互联网": "high", "商业/金融": "high", "科研教育": "medium" },
    specificJobs: { "数据分析师": "高", "后端开发工程师": "高", "财务分析师": "中", "人力资源专员": "中", "供应链/物流管理": "中" },
    scenarios: {
      "数据分析师": "SQL是数据分析师从数据库提取数据的核心技能",
      "供应链/物流管理": "SQL可以用于ERP/WMS系统的数据查询和库存分析",
    },
  },
  R: {
    aliases: ["r语言", "rstudio"],
    domains: { "商业/金融": "high", "科研教育": "high", "医疗健康": "medium" },
    specificJobs: { "数据分析师": "高", "保险/精算师": "中", "科研人员/科学家": "中", "生物医药/生物信息研发": "中" },
  },
  // ---- 框架与平台 ----
  React: {
    aliases: ["react", "reactjs", "react.js", "vue", "vuejs", "vue.js"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "前端开发工程师": "高" },
  },
  "机器学习": {
    aliases: ["机器学习", "machine learning", "ml", "深度学习", "deep learning", "dl"],
    domains: { "计算机/互联网": "high", "医疗健康": "medium", "科研教育": "medium" },
    specificJobs: { "AI工程师": "高", "数据分析师": "中", "生物医药/生物信息研发": "中", "芯片/半导体工程师": "中" },
    scenarios: {
      "AI工程师": "机器学习/深度学习是AI工程师的核心能力",
    },
  },
  LLM: {
    aliases: ["llm", "大模型", "prompt", "prompt engineering", "提示词", "大语言模型", "rag", "agent"],
    domains: { "计算机/互联网": "high", "商业/金融": "medium", "文化创意": "medium" },
    specificJobs: {
      "AI产品经理": "高", "AI工程师": "高", "产品经理": "中", "运营专员": "中",
      "咨询顾问": "中", "记者/编辑/传媒": "中", "翻译/本地化": "中",
    },
    scenarios: {
      "AI产品经理": "LLM产品化能力（Prompt/RAG/Agent）是AI产品经理的差异化竞争力",
      "运营专员": "用LLM自动化内容创作、客服回复、数据分类，是运营效率的倍增器",
    },
  },
  "网络安全": {
    aliases: ["网络安全", "渗透测试", "安全", "ctf", "渗透", "漏洞", "信息安全"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "网络安全工程师": "高", "后端开发工程师": "中", "律师/法务": "中" },
    scenarios: {
      "律师/法务": "懂网络安全的法务在数据合规/隐私诉讼中是稀缺复合型人才",
    },
  },
  Linux: {
    aliases: ["linux", "unix", "shell", "bash", "运维"],
    domains: { "计算机/互联网": "high", "工程技术": "medium" },
    specificJobs: { "后端开发工程师": "高", "嵌入式开发工程师": "高", "AI工程师": "中", "网络安全工程师": "中" },
  },
  Git: {
    aliases: ["git", "github", "gitlab", "版本控制"],
    domains: { "计算机/互联网": "high", "工程技术": "medium", "科研教育": "medium" },
    specificJobs: {
      "前端开发工程师": "中", "后端开发工程师": "中", "AI工程师": "中", "嵌入式开发工程师": "中",
      "科研人员/科学家": "中", "芯片/半导体工程师": "中",
    },
  },
  "数据结构与算法": {
    aliases: ["算法", "数据结构", "leetcode", "算法题", "刷题"],
    domains: { "计算机/互联网": "high" },
    specificJobs: {
      "前端开发工程师": "高", "后端开发工程师": "高", "AI工程师": "高",
      "芯片/半导体工程师": "中", "嵌入式开发工程师": "中",
    },
  },
  "软件开发流程": {
    aliases: ["敏捷", "scrum", "devops", "ci/cd", "需求分析", "软件工程", "系统设计"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "产品经理": "高", "AI产品经理": "高", "前端开发工程师": "中", "后端开发工程师": "中" },
    scenarios: {
      "产品经理": "懂开发流程的产品经理能精准评估技术成本和排期",
    },
  },
  "嵌入式开发": {
    aliases: ["嵌入式", "单片机", "mcu", "stm32", "rtos", "freeRTOS", "arm"],
    domains: { "工程技术": "high", "计算机/互联网": "high" },
    specificJobs: { "嵌入式开发工程师": "高", "航空航天工程师": "中", "新能源/碳中和工程师": "中", "电气工程师": "中" },
  },
  CAD: {
    aliases: ["cad", "autocad", "计算机辅助设计"],
    domains: { "工程技术": "high", "文化创意": "medium" },
    specificJobs: {
      "机械设计工程师": "高", "建筑/土木工程师": "高", "建筑师": "高",
      "电气工程师": "中", "服装/纺织设计师": "中", "园林/风景园林设计师": "中",
      "城乡规划师": "中", "船舶/海事工程师": "中", "工业设计师": "中",
    },
  },

  // ============================================================
  // 2. 数据分析与工具
  // ============================================================
  Excel: {
    aliases: ["excel", "vba", "数据透视表", "高级excel", "excel建模"],
    domains: { "商业/金融": "high", "计算机/互联网": "medium", "科研教育": "medium", "医疗健康": "low" },
    specificJobs: {
      "数据分析师": "高", "财务分析师": "高", "咨询顾问": "高", "运营专员": "高",
      "供应链/物流管理": "高", "人力资源专员": "高", "销售/商务BD": "高", "保险/精算师": "高",
      "跨境电商运营": "高", "电商运营": "高", "建筑/土木工程师": "中", "酒店管理/旅游": "中",
      "公务员/公共管理": "中", "科研人员/科学家": "中", "食品科学/营养师": "中",
    },
  },
  PPT: {
    aliases: ["ppt", "powerpoint", "演讲", "汇报", "提案"],
    domains: { "商业/金融": "high", "公共服务": "medium", "文化创意": "medium" },
    specificJobs: {
      "咨询顾问": "高", "产品经理": "中", "AI产品经理": "中", "公务员/公共管理": "中",
      "销售/商务BD": "中", "教师/教研": "中",
    },
    scenarios: {
      "咨询顾问": "PPT表达能力是咨询行业的核心交付载体",
    },
  },
  "数据可视化": {
    aliases: ["数据可视化", "tableau", "powerbi", "bi", "dashboard", "echarts", "可视化"],
    domains: { "计算机/互联网": "high", "商业/金融": "high" },
    specificJobs: { "数据分析师": "高", "财务分析师": "中", "运营专员": "中", "科研人员/科学家": "中" },
  },
  "统计学": {
    aliases: ["统计学", "统计", "概率论", "假设检验", "ab测试", "ab实验", "回归分析"],
    domains: { "商业/金融": "high", "科研教育": "high", "医疗健康": "medium" },
    specificJobs: {
      "数据分析师": "高", "保险/精算师": "高", "科研人员/科学家": "高",
      "生物医药/生物信息研发": "中", "食品科学/营养师": "中", "财务分析师": "中",
      "心理学/心理咨询师": "中",
    },
  },
  "财务建模": {
    aliases: ["财务建模", "财务分析", "估值", "dcf", "三张表", "财务报表"],
    domains: { "商业/金融": "high" },
    specificJobs: { "财务分析师": "高", "咨询顾问": "中", "保险/精算师": "中", "供应链/物流管理": "中" },
  },
  "商务英语": {
    aliases: ["商务英语", "英文写作", "英文阅读", "英语六级", "四六级", "雅思", "托福"],
    domains: { "商业/金融": "high", "文化创意": "medium", "酒店/旅游/电商": "high" },
    specificJobs: {
      "翻译/本地化": "高", "跨境电商运营": "高", "咨询顾问": "高",
      "酒店管理/旅游": "中", "律师/法务": "中", "记者/编辑/传媒": "中",
      "科研人员/科学家": "中", "医生/临床医师": "中",
    },
  },
  "小语种": {
    aliases: ["日语", "韩语", "法语", "德语", "西班牙语", "日语n1", "法语b2", "小语种"],
    domains: { "酒店/旅游/电商": "high", "文化创意": "medium" },
    specificJobs: { "翻译/本地化": "高", "跨境电商运营": "高", "酒店管理/旅游": "高" },
  },
  GIS: {
    aliases: ["gis", "arcgis", "地理信息", "遥感", "qgis", "无人机"],
    domains: { "工程技术": "high", "科研教育": "high" },
    specificJobs: {
      "测绘工程师": "高", "城乡规划师": "高", "地质/矿业工程师": "高",
      "环境科学/环保工程师": "中", "园林/风景园林设计师": "中", "农业/农艺师": "中",
    },
  },
  BIM: {
    aliases: ["bim", "revit", "建筑信息模型"],
    domains: { "工程技术": "high" },
    specificJobs: { "建筑/土木工程师": "高", "建筑师": "高", "园林/风景园林设计师": "中" },
  },
  ERP: {
    aliases: ["erp", "sap", "用友", "金蝶", "wms", "crm", "企业资源计划"],
    domains: { "商业/金融": "high", "计算机/互联网": "medium" },
    specificJobs: { "供应链/物流管理": "高", "人力资源专员": "中", "财务分析师": "中" },
  },
  CAT: {
    aliases: ["cat工具", "trados", "memoq", "memoQ", "翻译辅助工具", "计算机辅助翻译"],
    domains: { "酒店/旅游/电商": "high" },
    specificJobs: { "翻译/本地化": "高" },
  },

  // ============================================================
  // 3. 商业运营与营销
  // ============================================================
  "文案写作": {
    aliases: ["文案", "写作", "编辑", "公众号", "软文", "原创文章"],
    domains: { "商业/金融": "medium", "文化创意": "high", "公共服务": "medium" },
    specificJobs: {
      "新媒体运营": "高", "记者/编辑/传媒": "高", "运营专员": "中",
      "电商运营": "中", "公务员/公共管理": "中", "翻译/本地化": "中",
    },
  },
  "内容运营": {
    aliases: ["内容运营", "公众号运营", "小红书", "内容策划", "选题策划"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "新媒体运营": "高", "运营专员": "中", "电商运营": "中" },
  },
  "用户增长": {
    aliases: ["用户增长", "增长黑客", "aarrr", "用户运营", "社群运营"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "运营专员": "高", "新媒体运营": "中", "产品经理": "中" },
  },
  "活动策划": {
    aliases: ["活动策划", "策划", "活动执行", "线上活动", "线下活动"],
    domains: { "计算机/互联网": "medium", "文化创意": "medium", "公共服务": "medium" },
    specificJobs: { "运营专员": "高", "新媒体运营": "中", "酒店管理/旅游": "中", "社会工作者/社工": "中" },
  },
  "直播运营": {
    aliases: ["直播", "直播带货", "抖音直播", "淘宝直播", "主播"],
    domains: { "酒店/旅游/电商": "high" },
    specificJobs: { "电商运营": "高", "新媒体运营": "中" },
  },
  "选品与供应链": {
    aliases: ["选品", "供应链", "采购", "供应商", "仓储", "物流"],
    domains: { "酒店/旅游/电商": "high", "商业/金融": "high" },
    specificJobs: { "跨境电商运营": "高", "电商运营": "高", "供应链/物流管理": "高" },
  },
  "销售能力": {
    aliases: ["销售", "客户开发", "陌拜", "地推", "拓客", "谈判"],
    domains: { "商业/金融": "high" },
    specificJobs: { "销售/商务BD": "高", "酒店管理/旅游": "中", "艺术家/插画师": "中" },
    scenarios: {
      "艺术家/插画师": "独立接商业委托需要销售和沟通能力，谈判决定报价和合作条件",
    },
  },
  "客户服务": {
    aliases: ["客服", "客户服务", "客户沟通", "客诉处理", "服务意识"],
    domains: { "酒店/旅游/电商": "high", "医疗健康": "medium", "公共服务": "medium" },
    specificJobs: { "酒店管理/旅游": "高", "销售/商务BD": "中", "护士/护理": "中" },
  },
  "招聘面试": {
    aliases: ["招聘", "面试", "猎头", "人才测评"],
    domains: { "商业/金融": "high" },
    specificJobs: { "人力资源专员": "高" },
  },
  "劳动法合规": {
    aliases: ["劳动法", "社保", "公积金", "员工关系", "劳动合同"],
    domains: { "商业/金融": "high", "公共服务": "medium" },
    specificJobs: { "人力资源专员": "高", "律师/法务": "中" },
  },
  "法律文书写作": {
    aliases: ["法律文书", "合同", "诉状", "法律检索", "案例分析"],
    domains: { "公共服务": "high" },
    specificJobs: { "律师/法务": "高" },
  },
  "申论写作": {
    aliases: ["申论", "行测", "结构化面试", "公考", "公务员"],
    domains: { "公共服务": "high" },
    specificJobs: { "公务员/公共管理": "高", "社会工作者/社工": "中" },
  },

  // ============================================================
  // 4. 工程与制造
  // ============================================================
  SolidWorks: {
    aliases: ["solidworks", "sw", "三维建模", "3d建模", "creo", "ug", "nx", "inventor"],
    domains: { "工程技术": "high" },
    specificJobs: { "机械设计工程师": "高", "航空航天工程师": "中", "工业设计师": "中" },
  },
  "有限元分析": {
    aliases: ["有限元", "fea", "ansys", "abaqus", "仿真", "结构分析"],
    domains: { "工程技术": "high" },
    specificJobs: { "机械设计工程师": "高", "建筑/土木工程师": "中", "航空航天工程师": "中", "船舶/海事工程师": "中" },
  },
  "电子电路设计": {
    aliases: ["电路设计", "pcb", "altium", "立创eda", "电路仿真", "multisim"],
    domains: { "工程技术": "high" },
    specificJobs: { "电气工程师": "高", "嵌入式开发工程师": "中", "新能源/碳中和工程师": "中" },
  },
  Verilog: {
    aliases: ["verilog", "systemverilog", "sv", "hdl", "vhdl"],
    domains: { "工程技术": "high", "计算机/互联网": "high" },
    specificJobs: { "芯片/半导体工程师": "高" },
  },
  "机械原理": {
    aliases: ["机械原理", "机械设计", "理论力学", "材料力学", "工程力学"],
    domains: { "工程技术": "high" },
    specificJobs: { "机械设计工程师": "高", "航空航天工程师": "中", "船舶/海事工程师": "中" },
  },
  "结构力学": {
    aliases: ["结构力学", "材料力学", "土力学", "结构设计", "混凝土结构"],
    domains: { "工程技术": "high" },
    specificJobs: { "建筑/土木工程师": "高", "建筑师": "中", "地质/矿业工程师": "中" },
  },
  "电力电子": {
    aliases: ["电力电子", "逆变器", "整流器", "dc/dc", "变换器", "pwm"],
    domains: { "工程技术": "high" },
    specificJobs: { "电气工程师": "高", "新能源/碳中和工程师": "高" },
  },
  "继电保护": {
    aliases: ["继电保护", "电力系统", "变电站", "配电网"],
    domains: { "工程技术": "high" },
    specificJobs: { "电气工程师": "高" },
  },
  "化学合成": {
    aliases: ["有机合成", "合成", "化学实验", "合成路线", "分离提纯"],
    domains: { "工程技术": "high", "科研教育": "high", "医疗健康": "medium" },
    specificJobs: { "化学/材料工程师": "高", "药剂师/药学": "中", "食品科学/营养师": "中" },
  },
  "材料表征": {
    aliases: ["sem", "tem", "xrd", "xrf", "材料测试", "表征", "粒度分析"],
    domains: { "工程技术": "high", "科研教育": "high" },
    specificJobs: { "化学/材料工程师": "高", "科研人员/科学家": "中" },
  },
  "空气动力学": {
    aliases: ["空气动力学", "流体力学", "cfd", "飞行动力学"],
    domains: { "工程技术": "high" },
    specificJobs: { "航空航天工程师": "高", "船舶/海事工程师": "中" },
  },
  "海洋工程": {
    aliases: ["船舶原理", "船体结构", "轮机", "海洋平台", "港口工程"],
    domains: { "工程技术": "high" },
    specificJobs: { "船舶/海事工程师": "高" },
  },

  // ============================================================
  // 5. 医疗健康与生命科学
  // ============================================================
  "临床医学": {
    aliases: ["临床医学", "内科学", "外科学", "诊断学", "病理", "病历书写"],
    domains: { "医疗健康": "high" },
    specificJobs: { "医生/临床医师": "高", "护士/护理": "中", "药剂师/药学": "中" },
  },
  "护理操作": {
    aliases: ["护理学", "基础护理", "静脉输液", "生命体征", "护理操作"],
    domains: { "医疗健康": "high" },
    specificJobs: { "护士/护理": "高", "医生/临床医师": "中" },
  },
  "药理学": {
    aliases: ["药理学", "药剂学", "药物分析", "药事管理"],
    domains: { "医疗健康": "high" },
    specificJobs: { "药剂师/药学": "高", "医生/临床医师": "中", "生物医药/生物信息研发": "中" },
  },
  "心理学理论": {
    aliases: ["心理学", "普通心理学", "发展心理学", "异常心理学", "心理咨询"],
    domains: { "医疗健康": "high", "商业/金融": "medium" },
    specificJobs: {
      "心理学/心理咨询师": "高", "教师/教研": "中", "人力资源专员": "中", "社会工作者/社工": "中",
    },
  },
  "心理咨询技术": {
    aliases: ["认知行为", "cbt", "精神分析", "人本主义", "个案概念化"],
    domains: { "医疗健康": "high" },
    specificJobs: { "心理学/心理咨询师": "高" },
  },
  "运动解剖学": {
    aliases: ["运动解剖", "运动生理", "解剖学", "康复评定"],
    domains: { "医疗健康": "high" },
    specificJobs: { "康复训练师": "高", "健身教练/运动康复": "高", "护士/护理": "中" },
  },
  "电商数据分析": {
    aliases: ["电商数据分析", "生意参谋", "京东商智", "千牛", "直通车"],
    domains: { "酒店/旅游/电商": "high", "商业/金融": "medium" },
    specificJobs: { "电商运营": "高", "跨境电商运营": "高", "新媒体运营": "中", "数据分析师": "中" },
    scenarios: {
      "电商运营": "电商平台数据分析（生意参谋/千牛）是运营优化转化率的核心能力",
    },
  },
  "分子生物学": {
    aliases: ["分子生物", "pcr", "基因测序", "western blot", "细胞培养"],
    domains: { "医疗健康": "high", "科研教育": "high" },
    specificJobs: { "生物医药/生物信息研发": "高", "科研人员/科学家": "中", "食品科学/营养师": "中" },
  },
  "食品工艺": {
    aliases: ["食品工艺", "食品加工", "食品检测", "haccp", "感官评价"],
    domains: { "医疗健康": "high", "科研教育": "high" },
    specificJobs: { "食品科学/营养师": "高" },
  },
  "兽医临床": {
    aliases: ["兽医", "动物疾病", "宠物临床", "动物解剖", "兽医药理"],
    domains: { "医疗健康": "high" },
    specificJobs: { "兽医/动物医学": "高" },
  },
  "流行病学": {
    aliases: ["流行病学", "公共卫生", "预防医学", "健康教育"],
    domains: { "医疗健康": "high", "公共服务": "high" },
    specificJobs: { "医生/临床医师": "中", "护士/护理": "中", "社会工作者/社工": "中" },
  },

  // ============================================================
  // 6. 通用能力与创意设计
  // ============================================================
  Figma: {
    aliases: ["figma", "sketch", "原型设计", "axure", "低保真", "高保真"],
    domains: { "计算机/互联网": "high", "文化创意": "medium" },
    specificJobs: { "UI/UX设计师": "高", "产品经理": "中", "AI产品经理": "中", "工业设计师": "中" },
  },
  "平面设计": {
    aliases: ["ps", "photoshop", "平面设计", "illustrator", "ai", "海报设计"],
    domains: { "文化创意": "high" },
    specificJobs: {
      "UI/UX设计师": "高", "艺术家/插画师": "高", "新媒体运营": "中",
      "服装/纺织设计师": "中", "工业设计师": "中",
    },
  },
  "插画创作": {
    aliases: ["插画", "板绘", "procreate", "手绘", "角色设计"],
    domains: { "文化创意": "high" },
    specificJobs: { "艺术家/插画师": "高", "服装/纺织设计师": "中" },
  },
  "视听语言": {
    aliases: ["剪辑", "premiere", "剪映", "pr", "摄影", "灯光", "导演"],
    domains: { "文化创意": "high" },
    specificJobs: { "影视/导演/编导": "高", "新媒体运营": "中", "记者/编辑/传媒": "中" },
  },
  "音乐制作": {
    aliases: ["乐理", "视唱", "钢琴", "编曲", "cubase", "logic", "混音", "演唱"],
    domains: { "文化创意": "high" },
    specificJobs: { "音乐/表演艺术": "高" },
  },
  "工业设计手绘": {
    aliases: ["工业设计", "产品速写", "rhino", "keyshot", "建模渲染"],
    domains: { "文化创意": "high", "工程技术": "high" },
    specificJobs: { "工业设计师": "高" },
  },
  "教学设计": {
    aliases: ["教学设计", "教案", "课程设计", "教学方法", "课堂管理"],
    domains: { "科研教育": "high" },
    specificJobs: { "教师/教研": "高" },
  },
  "学术写作": {
    aliases: ["论文写作", "sci", "学术写作", "参考文献", "latex", "基金申请"],
    domains: { "科研教育": "high", "医疗健康": "medium" },
    specificJobs: { "科研人员/科学家": "高", "医生/临床医师": "中", "生物医药/生物信息研发": "中" },
  },
  "田野调查": {
    aliases: ["田间试验", "作物栽培", "土壤肥料", "植物保护", "病虫害"],
    domains: { "科研教育": "high" },
    specificJobs: { "农业/农艺师": "高" },
  },
  "社会工作方法": {
    aliases: ["个案工作", "小组工作", "社区工作", "社会政策", "心理干预"],
    domains: { "公共服务": "high" },
    specificJobs: { "社会工作者/社工": "高", "心理学/心理咨询师": "中" },
  },
  "档案管理": {
    aliases: ["档案学", "图书情报", "信息组织", "信息检索", "编目", "数字化"],
    domains: { "公共服务": "high" },
    specificJobs: { "档案/图书情报/信息管理": "高" },
  },
  "产品思维": {
    aliases: ["产品思维", "产品感", "用户中心", "ux", "用户体验", "产品管理"],
    domains: { "计算机/互联网": "high" },
    specificJobs: { "产品经理": "高", "AI产品经理": "高", "UI/UX设计师": "中", "运营专员": "中" },
  },
};

// ============================================================
// 6.2 领域→岗位 映射表（按技能命中的领域，为对应岗位打基础分）
// ============================================================
export const DOMAIN_TO_JOBS: Record<SkillDomain, string[]> = {
  "计算机/互联网": [
    "AI产品经理", "数据分析师", "前端开发工程师", "后端开发工程师",
    "运营专员", "产品经理", "跨境电商运营", "新媒体运营", "UI/UX设计师",
    "AI工程师", "游戏开发/设计师", "网络安全工程师", "芯片/半导体工程师",
    "嵌入式开发工程师", "咨询顾问",
  ],
  "工程技术": [
    "嵌入式开发工程师", "机械设计工程师", "芯片/半导体工程师", "建筑/土木工程师",
    "新能源/碳中和工程师", "环境科学/环保工程师", "电气工程师", "化学/材料工程师",
    "航空航天工程师", "园林/风景园林设计师", "城乡规划师", "建筑师",
    "地质/矿业工程师", "测绘工程师", "船舶/海事工程师", "工业设计师",
  ],
  "商业/金融": [
    "人力资源专员", "财务分析师", "咨询顾问", "供应链/物流管理",
    "销售/商务BD", "翻译/本地化", "保险/精算师", "公务员/公共管理",
  ],
  "医疗健康": [
    "康复训练师", "医生/临床医师", "生物医药/生物信息研发", "心理学/心理咨询师",
    "食品科学/营养师", "护士/护理", "药剂师/药学", "健身教练/运动康复",
    "兽医/动物医学",
  ],
  "科研教育": [
    "翻译/本地化", "教师/教研", "财务分析师", "生物医药/生物信息研发",
    "咨询顾问", "食品科学/营养师", "化学/材料工程师", "科研人员/科学家",
    "环境科学/环保工程师", "测绘工程师", "档案/图书情报/信息管理",
    "农业/农艺师",
  ],
  "文化创意": [
    "翻译/本地化", "教师/教研", "UI/UX设计师", "记者/编辑/传媒",
    "艺术家/插画师", "建筑师", "园林/风景园林设计师",
    "影视/导演/编导", "音乐/表演艺术", "服装/纺织设计师", "工业设计师",
  ],
  "公共服务": [
    "律师/法务", "公务员/公共管理", "社会工作者/社工",
    "档案/图书情报/信息管理", "人力资源专员",
  ],
  "酒店/旅游/电商": [
    "酒店管理/旅游", "跨境电商运营", "电商运营", "新媒体运营",
    "销售/商务BD", "翻译/本地化",
  ],
};

// 领域打分权重（决定匹配到多少岗位后加成多少）
const DOMAIN_WEIGHT: Record<SkillDomain, number> = {
  "计算机/互联网": 1,
  "工程技术": 1.2,   // 工程类技能门槛高，迁移价值更高
  "商业/金融": 1,
  "医疗健康": 1.3,   // 医疗类技能专业性最强
  "科研教育": 0.9,
  "文化创意": 1,
  "公共服务": 1,
  "酒店/旅游/电商": 0.85,
};

// ============================================================
// 6.3 技能文本提取（从 existingSkills + extraNote 自由文本抽取）
// ============================================================

/**
 * 从自由文本中提取命中的技能
 * 支持：中英文、大小写、缩写、别名
 * 示例：
 *   "Excel熟练，Python会一点，做过用户运营和活动策划"
 *   → [ ["Excel", 4], ["Python", 2], ["用户增长", 3], ["活动策划", 4] ]
 * 返回： [{ name, level: 1-5, raw }]
 */
export function extractSkillHits(rawText: string): {
  name: string;
  level: number; // 1-5 熟练度（根据文本中的程度词推断）
  raw: string;
}[] {
  if (!rawText) return [];
  const normalized = rawText
    .toLowerCase()
    .replace(/[,，、;；\n\s]+/g, "|")
    .replace(/[（(][^）)]*[）)]/g, "");

  // 程度词表
  const profMap: Array<[RegExp, number]> = [
    [/(精通|熟练掌握|深度掌握|多年|专家|proficient|expert|advanced|master)/, 5],
    [/(熟练|擅长|熟悉|fluent|good at|experienced|掌握)/, 4],
    [/(会用|了解|用过|实习时|学习过|can use|basic|familiar)/, 3],
    [/(知道|接触过|入门|略懂|beginner)/, 2],
  ];

  const results: Map<string, { name: string; level: number; raw: string }> = new Map();

  for (const [canonical, entry] of Object.entries(LIBRARY_SKILLS)) {
    const aliases = [canonical.toLowerCase(), ...entry.aliases];
    for (const alias of aliases) {
      if (alias.length < 2) continue; // 避免"go"/"c"等单字短alias误匹配（实际上JS里alias不是单字符）
      if (normalized.includes(alias)) {
        // 推断程度
        let level = 3; // 默认中等
        const context = rawText.slice(
          Math.max(0, rawText.toLowerCase().indexOf(alias) - 6),
          rawText.toLowerCase().indexOf(alias) + alias.length + 6
        );
        for (const [re, lvl] of profMap) {
          if (re.test(context)) { level = lvl; break; }
        }
        // 保留最高分
        const key = canonical;
        const prev = results.get(key);
        if (!prev || level > prev.level) {
          results.set(key, { name: canonical, level, raw: alias });
        }
        break;
      }
    }
  }

  return Array.from(results.values()).sort((a, b) => b.level - a.level);
}

// ============================================================
// 6.4 技能 → 岗位匹配（用于 matchDirection 的交叉定位）
// ============================================================

export type SkillJobMatch = {
  jobName: string;
  score: number;       // 0-10，匹配度
  skills: string[];    // 命中的技能
  reasons: string[];   // 迁移理由（1-2条）
  matchDegree: "高" | "中" | "低";
};

/**
 * 输入一组技能（命中结果或原始字符串数组），输出匹配的岗位列表
 * 用于：路径B的探索方向的「技能迁移」候选来源
 */
export function matchJobsBySkills(
  skills: Array<{ name: string; level?: number }> | string[],
  allJobNames: string[]
): SkillJobMatch[] {
  if (!skills || skills.length === 0) return [];

  const normalized = skills.map((s) =>
    typeof s === "string" ? { name: s, level: 3 } : s
  );

  // jobName → 聚合
  const jobAgg: Record<string, {
    skillScore: number;
    hitSkills: string[];
    scenarios: string[];
  }> = {};

  for (const { name, level = 3 } of normalized) {
    const entry = LIBRARY_SKILLS[name];
    if (!entry) continue;
    const levelW = level / 5;

    // 1. specificJobs 直接命中（最高优先级）
    if (entry.specificJobs) {
      for (const [jobName, degree] of Object.entries(entry.specificJobs)) {
        if (!allJobNames.includes(jobName)) continue;
        if (!jobAgg[jobName]) jobAgg[jobName] = { skillScore: 0, hitSkills: [], scenarios: [] };
        const base = degree === "高" ? 4 : 2.5;
        jobAgg[jobName].skillScore += base * levelW;
        if (!jobAgg[jobName].hitSkills.includes(name)) jobAgg[jobName].hitSkills.push(name);
        const sc = entry.scenarios?.[jobName];
        if (sc && !jobAgg[jobName].scenarios.includes(sc)) {
          jobAgg[jobName].scenarios.push(sc);
        }
      }
    }

    // 2. domains 匹配（次优先级）
    for (const [domain, importance] of Object.entries(entry.domains) as [SkillDomain, "high" | "medium" | "low"][]) {
      const jobs = DOMAIN_TO_JOBS[domain] || [];
      for (const jobName of jobs) {
        if (!allJobNames.includes(jobName)) continue;
        if (!jobAgg[jobName]) jobAgg[jobName] = { skillScore: 0, hitSkills: [], scenarios: [] };
        const base = importance === "high" ? 1.8 : importance === "medium" ? 1.0 : 0.4;
        const w = DOMAIN_WEIGHT[domain] || 1;
        jobAgg[jobName].skillScore += base * levelW * w;
        if (!jobAgg[jobName].hitSkills.includes(name)) jobAgg[jobName].hitSkills.push(name);
      }
    }
  }

  // 3. 汇总评分和理由
  const results: SkillJobMatch[] = Object.entries(jobAgg).map(([jobName, data]) => {
    // 归一化到 0-10（满分会出现在 3项高+specificJob 的情况，约 12+；clamp 到 10）
    const score = Math.round(Math.min(data.skillScore, 10) * 10) / 10;
    const matchDegree: "高" | "中" | "低" = score >= 6 ? "高" : score >= 3 ? "中" : "低";

    const reasons: string[] = [];
    if (data.scenarios.length > 0) {
      reasons.push(data.scenarios[0]);
    }
    if (data.hitSkills.length >= 2) {
      reasons.push(
        `你已掌握${data.hitSkills.slice(0, 3).join("、")}，是${jobName}招聘中的加分项`
      );
    } else if (data.hitSkills.length === 1) {
      reasons.push(`${data.hitSkills[0]}是${jobName}岗位的常见能力要求`);
    }

    return { jobName, score, skills: data.hitSkills, reasons, matchDegree };
  });

  return results
    .filter((r) => r.score >= 2.5) // 过滤低分噪声
    .sort((a, b) => b.score - a.score);
}

// ============================================================
// 6.5 生成 skillTransferMap 风格的 entry（给 analyzeSkillTransfer 使用）
// ============================================================
/**
 * 从技能适配库获取 某技能→某岗位 的迁移度和场景（给 analyzeSkillTransfer 用）
 * 优先 specificJobs > domains 推断；找不到返回 null
 */
export function getLibraryTransfer(
  skillName: string,
  jobName: string
): { degree: "高" | "中" | "低"; scenario: string } | null {
  const entry = LIBRARY_SKILLS[skillName];
  if (!entry) return null;

  // 1. 优先 specificJobs
  if (entry.specificJobs?.[jobName]) {
    const degree = entry.specificJobs[jobName];
    const scenario = entry.scenarios?.[jobName] ||
      `${skillName}在${jobName}岗位中有大量实际应用场景，经验可直接迁移复用`;
    return { degree, scenario };
  }

  // 2. 从 domains 反推
  const domainsHit = Object.entries(entry.domains)
    .filter(([, importance]) => importance !== "low") as [SkillDomain, "high" | "medium"][];
  for (const [domain, importance] of domainsHit) {
    const jobs = DOMAIN_TO_JOBS[domain] || [];
    if (jobs.includes(jobName)) {
      return {
        degree: importance === "high" ? "中" : "低",
        scenario: `${skillName}属于${domain}领域的通用能力，能在${jobName}中找到应用场景，需要结合岗位做专项深化`,
      };
    }
  }

  return null;
}

// 导出完整 canonical 列表（用于前端 datalist）
export const ALL_TRANSFER_SKILLS = Object.keys(LIBRARY_SKILLS);
