// V2 岗位能力模型数据模板
// 每个岗位包含 skillRefs（能力引用）和 baseRoadmap（基础路线）

import { getSkillBlueprint } from "./skillLibrary";

export type V2Skill = {
  name: string;
  category: "core" | "auxiliary" | "bonus";
  targetLevel: number; // 1-5
  gap: string;
};

// 模块九：任务颗粒度细化 —— task 支持字符串和对象两种格式（向下兼容）
export type TaskObject = {
  name: string;
  hours?: number;
  scope?: string;
  deliverable?: string;
};
export type Task = string | TaskObject;

export type V2RoadmapPhase = {
  phase: string;
  goal: string;
  tasks: Task[];
  related_skills: string[];
  defaultDuration: string;
  projects?: string[];
  resources?: string[];
};

export type JobTemplate = {
  jobName: string;
  requiredScores?: Record<string, number>;
  skillRefs: {
    name: string;
    targetLevel: number;
    gapOverride?: string;
  }[];
  baseRoadmap: V2RoadmapPhase[];
};

export const JOB_TEMPLATES: JobTemplate[] = [
  {
    jobName: "AI产品经理",
    requiredScores: {
      "产品思维": 4,
      "PRD撰写": 4,
      "AI技术理解": 3,
      "数据分析": 3,
      "用户调研": 3,
      "原型设计": 3,
      "沟通协调": 3
    },
    skillRefs: [
      { name: "产品思维", targetLevel: 4 },
      { name: "PRD撰写", targetLevel: 4 },
      { name: "AI技术理解", targetLevel: 3 },
      { name: "数据分析", targetLevel: 3 },
      { name: "用户调研", targetLevel: 3 },
      { name: "原型设计", targetLevel: 3 },
      { name: "沟通协调", targetLevel: 3 }
    ],
    baseRoadmap: [
      {
        phase: "产品思维入门",
        goal: "理解AI产品经理的核心职责和日常工作",
        tasks: [
          {
            name: "阅读《俞军产品方法论》前3章",
            hours: 4,
            scope: "第1-3章（产品经理是什么、企业级产品、用户价值），重点理解用户价值公式",
            deliverable: "写下3个你认为最重要的产品决策原则，每个用1-2句话解释",
          },
          {
            name: "拆解一个AI产品的PRD（豆包/Kimi）",
            hours: 3,
            scope: "从豆包、Kimi、ChatGPT中选一个，找到其公开PRD或功能介绍文档",
            deliverable: "用1页纸拆解它的用户场景、核心功能、差异化卖点",
          },
          {
            name: "撰写一份简易PRD",
            hours: 5,
            scope: "为你常用的一款App设计一个AI辅助功能（如智能推荐、AI助手）",
            deliverable: "500字PRD（含需求背景、用户场景、功能描述、成功指标）",
          },
        ],
        related_skills: ["产品思维", "PRD撰写"],
        defaultDuration: "3周",
        projects: ["拆解豆包/Kimi产品并输出一份完整PRD", "为一款AI助手产品撰写功能需求文档"],
        resources: ["《俞军产品方法论》", "人人都是产品经理社区 woshipm.com"],
      },
      {
        phase: "AI技术基础",
        goal: "掌握LLM核心概念，能与技术团队对话",
        tasks: [
          {
            name: "学习Token/Prompt/Fine-tuning原理",
            hours: 4,
            scope: "理解Token、上下文窗口、温度参数、幻觉问题的成因，以及Prompt工程和Fine-tuning的区别",
            deliverable: "用自己的话写一段200字解释LLM如何生成文本，并对比Prompt和Fine-tuning的适用场景",
          },
          {
            name: "调用LLM API搭建一个简单AI应用",
            hours: 3,
            scope: "用Python的requests库调用OpenAI/智谱API，发送一条消息并解析返回结果",
            deliverable: "可运行的Python脚本+返回结果截图，代码上传到GitHub Gist",
          },
          {
            name: "整理AI产品常见技术方案清单",
            hours: 3,
            scope: "调研RAG、Agent、Function Calling、Embedding等主流技术方案",
            deliverable: "一份包含6种方案的对比表（含适用场景、开发成本、典型产品）",
          },
        ],
        related_skills: ["AI技术理解"],
        defaultDuration: "3周",
        projects: ["用OpenAI/智谱API搭建一个智能问答小应用", "整理一份AI技术方案选型清单"],
        resources: ["OpenAI API官方文档 platform.openai.com", "吴恩达《ChatGPT Prompt Engineering for Developers》课程"],
      },
      {
        phase: "数据与调研",
        goal: "能独立完成用户调研和数据驱动决策",
        tasks: [
          {
            name: "学习SQL基础（SELECT/JOIN/GROUP BY）",
            hours: 5,
            scope: "SELECT、WHERE、GROUP BY、JOIN四个核心语法，在LeetCode SQL 50题中完成15题",
            deliverable: "用SQL查询一个公开数据集（如Kaggle电商数据）并输出3条业务结论",
          },
          {
            name: "设计并执行5-8次用户访谈",
            hours: 6,
            scope: "学习半结构化访谈方法，找5位目标用户每人做15-20分钟访谈",
            deliverable: "5份访谈记录+1份用户需求总结（含2个用户画像+5条核心痛点）",
          },
          {
            name: "用Excel输出调研数据分析报告",
            hours: 4,
            scope: "用Excel数据透视表整理访谈数据，做简单的频次和交叉分析",
            deliverable: "1份3页的调研分析报告（含图表、关键发现、行动建议）",
          },
        ],
        related_skills: ["数据分析", "用户调研"],
        defaultDuration: "3周",
        projects: ["完成5-8次用户访谈并输出洞察报告", "用SQL查询公开数据集并输出分析结论"],
        resources: ["《用户调研方法论》", "LeetCode SQL题库 leetcode.com"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合AI产品MVP的完整项目文档",
            hours: 5,
            scope: "把前期的PRD、AI产品方案、Figma原型设计稿、用户访谈报告、数据分析报告整合为一个完整的AI产品项目案例",
            deliverable: "一份完整的AI产品项目复盘文档（含PRD链接、原型、用户洞察、数据结论）",
          },
          {
            name: "搭建飞书文档/Notion个人作品集页面",
            hours: 3,
            scope: "用飞书文档或Notion创建公开作品集页面，整理AI产品项目链接、PRD文档、原型demo和复盘文章",
            deliverable: "一个可分享的作品集链接（含3个以上项目展示）",
          },
          {
            name: "完成AI产品经理模拟面试（产品case+AI技术理解）",
            hours: 4,
            scope: "准备1个产品case（如设计某AI功能的产品方案）口述演练，复习LLM/RAG/Agent等AI技术原理问答，限时回答5道高频题",
            deliverable: "产品case分析记录 + AI技术问答自评笔记（含薄弱项标注）",
          },
        ],
        related_skills: ["原型设计", "沟通协调", "产品思维", "PRD撰写"],
        defaultDuration: "4周",
        projects: ["从0到1设计并实现一个AI产品MVP", "整理完整项目文档作为面试作品集"],
        resources: ["Figma原型工具 figma.com", "《启示录：打造用户喜爱的产品》"],
      },
    ],
  },
  {
    jobName: "数据分析师",
    requiredScores: {
      "SQL查询": 4,
      "Python数据处理": 4,
      "数据可视化": 4,
      "统计学基础": 3,
      "业务理解": 3,
      "Excel进阶": 3,
      "机器学习入门": 2
    },
    skillRefs: [
      { name: "SQL查询", targetLevel: 4 },
      { name: "Python数据处理", targetLevel: 4 },
      { name: "数据可视化", targetLevel: 4 },
      { name: "统计学基础", targetLevel: 3 },
      { name: "业务理解", targetLevel: 3 },
      { name: "Excel进阶", targetLevel: 3 },
      { name: "机器学习入门", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "SQL与Excel基础",
        goal: "掌握数据获取与清洗的核心工具",
        tasks: [
          {
            name: "完成LeetCode SQL 50题高频题库",
            hours: 6,
            scope: "LeetCode SQL 50题中的高频面试题，重点掌握SELECT/JOIN/GROUP BY/HAVING",
            deliverable: "完成50道题，整理一份错题集和常用SQL模式笔记",
          },
          {
            name: "学习数据透视表和Power Query",
            hours: 4,
            scope: "Excel数据透视表创建、字段拖拽、计算字段；Power Query数据导入和清洗",
            deliverable: "用一份原始数据搭建可交互的数据透视表看板",
          },
          {
            name: "用SQL分析一个公开电商数据集",
            hours: 5,
            scope: "从Kaggle或天池下载电商数据集，用SQL完成RFM分析、复购率、品类销售等分析",
            deliverable: "一份SQL分析报告（含10个以上分析维度的查询结果）",
          },
        ],
        related_skills: ["SQL查询", "Excel进阶"],
        defaultDuration: "4周",
        projects: ["用SQL完成一个公开电商数据集的完整分析", "用Excel数据透视表搭建业务看板"],
        resources: ["LeetCode SQL 50题库", "《SQL必知必会》"],
      },
      {
        phase: "Python数据处理",
        goal: "能用Pandas完成数据清洗、转换、聚合",
        tasks: [
          {
            name: "学习Pandas数据清洗和转换",
            hours: 5,
            scope: "Pandas的DataFrame操作、缺失值处理、数据合并、分组聚合、透视表",
            deliverable: "用Pandas完成一份脏数据清洗脚本和说明文档",
          },
          {
            name: "用NumPy实现一个统计计算",
            hours: 4,
            scope: "NumPy数组运算、广播机制、均值/方差/相关系数等统计函数",
            deliverable: "实现一个含描述统计计算的NumPy脚本",
          },
          {
            name: "完成Kaggle数据集分析项目",
            hours: 7,
            scope: "从Kaggle选择一个数据集，完成数据清洗、探索分析、可视化全流程",
            deliverable: "一份Kaggle数据集分析项目（含notebook和分析报告）",
          },
        ],
        related_skills: ["Python数据处理"],
        defaultDuration: "4周",
        projects: ["完成一个Kaggle数据集清洗与分析项目", "用Pandas实现销售数据多维度聚合分析"],
        resources: ["Kaggle数据集平台 kaggle.com", "《利用Python进行数据分析》"],
      },
      {
        phase: "可视化与统计",
        goal: "能输出专业可视化报告并理解统计原理",
        tasks: [
          {
            name: "用Matplotlib+Seaborn完成5个可视化",
            hours: 5,
            scope: "Matplotlib基础图表、Seaborn统计图、配色与注释、子图布局",
            deliverable: "5张不同类型的可视化图表及代码",
          },
          {
            name: "学习描述统计和AB测试原理",
            hours: 4,
            scope: "均值/方差/分布、假设检验、p值、置信区间、AB测试设计与显著性判断",
            deliverable: "一份AB测试原理笔记和计算示例",
          },
          {
            name: "用Tableau制作交互式仪表盘",
            hours: 6,
            scope: "Tableau数据连接、字段拖拽、计算字段、过滤器、仪表盘交互",
            deliverable: "一个可交互的Tableau业务仪表盘",
          },
        ],
        related_skills: ["数据可视化", "统计学基础"],
        defaultDuration: "3周",
        projects: ["用Tableau制作一个交互式业务仪表盘", "完成一个AB测试案例分析报告"],
        resources: ["Tableau Public public.tableau.com", "《商务与经济统计》"],
      },
      {
        phase: "业务分析实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合SQL分析与Python数据建模为端到端分析项目",
            hours: 5,
            scope: "把前期的SQL查询脚本、Python分析Jupyter notebook、Tableau可视化看板、AB测试报告整合为一份完整的业务分析项目案例",
            deliverable: "一份包含数据清洗、分析、可视化、结论建议的完整分析报告（含代码和图表）",
          },
          {
            name: "搭建数据分析作品集（GitHub + Tableau Public）",
            hours: 3,
            scope: "在GitHub建立仓库存放分析代码和notebook，在Tableau Public发布可视化看板，整理可分享的作品集链接",
            deliverable: "一个GitHub仓库链接 + 一个Tableau Public看板公开链接",
          },
          {
            name: "完成数据分析师模拟面试（SQL手写+业务case+统计学）",
            hours: 4,
            scope: "从LeetCode SQL题库抽3道中高难度题限时完成，准备1个业务分析case口述（如DAU下降归因），复习AB测试和假设检验概念",
            deliverable: "SQL题答案 + 业务case分析记录 + 统计学概念自评笔记",
          },
        ],
        related_skills: ["业务理解", "机器学习入门"],
        defaultDuration: "3周",
        projects: ["为某产品定义北极星指标体系并完成分析报告", "完成一份端到端业务分析项目"],
        resources: ["《数据分析思维：分析方法和业务知识》", "199IT互联网数据资讯网 199it.com"],
      },
    ],
  },
  {
    jobName: "前端开发工程师",
    requiredScores: {
      "HTML/CSS": 4,
      "JavaScript/TypeScript": 4,
      "React/Vue框架": 4,
      "工程化工具": 3,
      "HTTP与浏览器原理": 3,
      "性能优化": 3,
      "UI设计基础": 2
    },
    skillRefs: [
      { name: "HTML/CSS", targetLevel: 4 },
      { name: "JavaScript/TypeScript", targetLevel: 4 },
      { name: "React/Vue框架", targetLevel: 4 },
      { name: "工程化工具", targetLevel: 3 },
      { name: "HTTP与浏览器原理", targetLevel: 3 },
      { name: "性能优化", targetLevel: 3 },
      { name: "UI设计基础", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "HTML/CSS与JS基础",
        goal: "掌握前端三件套，能独立编写静态页面",
        tasks: [
          {
            name: "完成freeCodeCamp前端课程",
            hours: 6,
            scope: "freeCodeCamp响应式Web设计认证课程，涵盖HTML/CSS基础和响应式布局",
            deliverable: "完成freeCodeCamp前端认证并取得证书",
          },
          {
            name: "用HTML+CSS还原3个设计稿",
            hours: 7,
            scope: "选取3个真实设计稿，用纯HTML+CSS还原，掌握Flexbox/Grid布局",
            deliverable: "3个还原的静态页面及源码",
          },
          {
            name: "学习JS核心语法和DOM操作",
            hours: 5,
            scope: "JS变量/函数/闭包/原型链、DOM查询与操作、事件处理",
            deliverable: "一份JS核心语法笔记和DOM操作示例代码",
          },
        ],
        related_skills: ["HTML/CSS", "JavaScript/TypeScript"],
        defaultDuration: "4周",
        projects: ["用HTML+CSS还原3个真实设计稿页面", "用原生JS实现一个待办事项应用"],
        resources: ["freeCodeCamp freecodecamp.org", "MDN Web Docs developer.mozilla.org"],
      },
      {
        phase: "框架与工程化",
        goal: "掌握React或Vue框架，理解现代前端工程化",
        tasks: [
          {
            name: "系统学习React/Vue官方教程",
            hours: 6,
            scope: "React/Vue组件、Props/State、生命周期、Hooks/Composition API",
            deliverable: "完成官方教程全部示例并整理学习笔记",
          },
          {
            name: "用框架实现一个Todo应用",
            hours: 5,
            scope: "用React/Vue实现Todo的增删改查、状态管理、组件拆分",
            deliverable: "一个功能完整的Todo应用及源码",
          },
          {
            name: "学习Webpack/Vite基本配置",
            hours: 4,
            scope: "Vite项目初始化、插件配置、构建打包；Webpack核心概念入门",
            deliverable: "用Vite搭建一个工程化项目模板",
          },
        ],
        related_skills: ["React/Vue框架", "工程化工具"],
        defaultDuration: "4周",
        projects: ["用React/Vue实现一个Todo应用", "用Vite搭建一个工程化项目模板"],
        resources: ["React官方文档 react.dev", "Vite官方文档 vitejs.dev"],
      },
      {
        phase: "原理与优化",
        goal: "理解浏览器原理，掌握性能优化方法",
        tasks: [
          {
            name: "学习浏览器渲染流程和事件循环",
            hours: 5,
            scope: "浏览器渲染管线、重排重绘、事件循环、宏任务/微任务",
            deliverable: "一份浏览器原理笔记和示例代码",
          },
          {
            name: "用Lighthouse分析并优化一个页面",
            hours: 5,
            scope: "Lighthouse性能审计、FCP/LCP/CLS指标、图片懒加载、资源压缩",
            deliverable: "一份Lighthouse优化前后对比报告",
          },
          {
            name: "学习HTTP缓存和CDN原理",
            hours: 4,
            scope: "强缓存/协商缓存、Cache-Control、ETag、CDN工作原理",
            deliverable: "一份HTTP缓存策略笔记和配置示例",
          },
        ],
        related_skills: ["HTTP与浏览器原理", "性能优化"],
        defaultDuration: "3周",
        projects: ["用Lighthouse分析并优化一个页面性能", "实现一个带HTTP缓存策略的静态站点"],
        resources: ["Chrome DevTools文档", "web.dev性能优化指南"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合完整前端项目代码与部署demo",
            hours: 6,
            scope: "把前期的前端项目代码、自研组件库、部署的网站整合为一个完整项目案例，补充README和技术文档",
            deliverable: "一份含项目代码仓库链接、在线demo地址、技术方案文档的完整项目展示",
          },
          {
            name: "搭建GitHub Pages个人主页展示项目",
            hours: 4,
            scope: "用GitHub Pages搭建个人主页，展示项目demo、技术博客和简历，整理可分享的作品集入口",
            deliverable: "一个GitHub Pages个人主页链接（含至少2个项目展示和在线demo）",
          },
          {
            name: "完成前端模拟面试（算法+八股文+手写代码）",
            hours: 5,
            scope: "从LeetCode刷3道中等难度算法题限时完成，复习HTTP/浏览器原理/闭包/事件循环等前端八股文，手写1个Promise或防抖节流",
            deliverable: "算法题答案 + 前端八股文自评笔记 + 手写代码记录",
          },
        ],
        related_skills: ["React/Vue框架", "UI设计基础"],
        defaultDuration: "4周",
        projects: ["实现一个完整电商首页项目", "开发一个带状态管理的SPA应用并部署上线"],
        resources: ["GitHub Pages pages.github.com", "《深入浅出React和Redux》"],
      },
    ],
  },
  {
    jobName: "后端开发工程师",
    requiredScores: {
      "编程语言（Java/Go/Python）": 4,
      "数据库": 4,
      "API设计": 4,
      "系统设计": 3,
      "Linux与部署": 3,
      "缓存与消息队列": 3,
      "网络安全": 2
    },
    skillRefs: [
      { name: "编程语言（Java/Go/Python）", targetLevel: 4 },
      { name: "数据库", targetLevel: 4 },
      { name: "API设计", targetLevel: 4 },
      { name: "系统设计", targetLevel: 3 },
      { name: "Linux与部署", targetLevel: 3 },
      { name: "缓存与消息队列", targetLevel: 3 },
      { name: "网络安全", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "语言与数据库基础",
        goal: "掌握一门后端语言和关系型数据库",
        tasks: [
          {
            name: "系统学习Java/Go/Python核心语法",
            hours: 6,
            scope: "选定一门后端语言，掌握语法、面向对象、并发、标准库",
            deliverable: "一份核心语法笔记和示例代码",
          },
          {
            name: "完成MySQL基础到索引优化学习",
            hours: 6,
            scope: "MySQL增删改查、索引原理、执行计划、事务与锁",
            deliverable: "一份MySQL学习笔记和索引优化实践记录",
          },
          {
            name: "实现一个简单的CRUD项目",
            hours: 7,
            scope: "用所选语言+MySQL实现一个含增删改查接口的REST服务",
            deliverable: "一个可运行的CRUD项目及源码",
          },
        ],
        related_skills: ["编程语言（Java/Go/Python）", "数据库"],
        defaultDuration: "4周",
        projects: ["用Spring Boot/Gin/FastAPI实现一个CRUD项目", "完成MySQL索引优化实战练习"],
        resources: ["《MySQL必知必会》", "Spring Boot官方指南 spring.io"],
      },
      {
        phase: "API与框架",
        goal: "掌握Web框架和API设计规范",
        tasks: [
          {
            name: "学习Spring Boot/Gin/FastAPI框架",
            hours: 5,
            scope: "框架核心组件、路由、中间件、依赖注入、配置管理",
            deliverable: "一份框架学习笔记和示例项目",
          },
          {
            name: "设计并实现一套RESTful API",
            hours: 6,
            scope: "RESTful规范、资源建模、HTTP方法、状态码、分页与过滤",
            deliverable: "一套RESTful API接口及源码",
          },
          {
            name: "学习JWT认证和参数校验",
            hours: 4,
            scope: "JWT原理与签发验证、参数校验中间件、异常统一处理",
            deliverable: "一套带JWT认证和参数校验的接口代码",
          },
        ],
        related_skills: ["API设计"],
        defaultDuration: "3周",
        projects: ["设计并实现一套带JWT认证的RESTful API", "完成一份API接口文档"],
        resources: ["RESTful API设计指南 restfulapi.net", "JWT官方文档 jwt.io"],
      },
      {
        phase: "中间件与部署",
        goal: "掌握Redis、消息队列和容器化部署",
        tasks: [
          {
            name: "学习Redis常用数据结构和缓存策略",
            hours: 5,
            scope: "Redis五大数据结构、缓存穿透/击穿/雪崩、过期与淘汰策略",
            deliverable: "一份Redis学习笔记和缓存设计文档",
          },
          {
            name: "了解RabbitMQ/Kafka基本使用",
            hours: 4,
            scope: "消息队列模型、RabbitMQ Exchange类型、Kafka Topic/Partition",
            deliverable: "一个消息生产消费示例代码",
          },
          {
            name: "用Docker部署一个微服务应用",
            hours: 6,
            scope: "Dockerfile编写、镜像构建、容器编排、Docker Compose多服务部署",
            deliverable: "一个用Docker Compose部署的微服务应用",
          },
        ],
        related_skills: ["缓存与消息队列", "Linux与部署"],
        defaultDuration: "3周",
        projects: ["用Redis实现一个缓存层并验证效果", "用Docker Compose部署一个微服务应用"],
        resources: ["Docker官方文档 docker.com", "《Redis设计与实现》"],
      },
      {
        phase: "系统设计与实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合后端服务代码与架构文档为完整项目",
            hours: 6,
            scope: "把前期的后端服务代码、API文档、数据库设计文档、部署脚本整合为一个完整后端项目案例，补充架构说明",
            deliverable: "一份含代码仓库链接、API文档、数据库ER图、部署说明的完整项目文档",
          },
          {
            name: "搭建GitHub仓库与技术博客作品集",
            hours: 3,
            scope: "在GitHub整理后端项目仓库（含README和架构图），在掘金/CSDN发布2篇技术博客，整理可分享的作品集入口",
            deliverable: "一个GitHub仓库链接 + 2篇技术博客链接",
          },
          {
            name: "完成后端模拟面试（算法+系统设计+八股文）",
            hours: 5,
            scope: "从LeetCode刷3道中等难度算法题，练习1道系统设计题（如设计短链系统），复习数据库索引/事务/网络协议等八股文",
            deliverable: "算法题答案 + 系统设计草图 + 数据库与网络八股文自评笔记",
          },
        ],
        related_skills: ["系统设计", "网络安全"],
        defaultDuration: "4周",
        projects: ["实现一个带缓存和消息队列的完整后端项目", "完成一份系统设计架构文档"],
        resources: ["《数据密集型应用系统设计》", "系统设计之美 systemdesign.one"],
      },
    ],
  },
  {
    jobName: "运营专员",
    requiredScores: {
      "内容运营": 4,
      "活动策划": 3,
      "数据分析": 3,
      "用户增长": 3,
      "社群运营": 3,
      "文案写作": 3
    },
    skillRefs: [
      { name: "内容运营", targetLevel: 4 },
      { name: "活动策划", targetLevel: 3 },
      { name: "数据分析", targetLevel: 3, gapOverride: "缺少用数据驱动运营决策的习惯" },
      { name: "用户增长", targetLevel: 3 },
      { name: "社群运营", targetLevel: 3 },
      { name: "文案写作", targetLevel: 3 }
    ],
    baseRoadmap: [
      {
        phase: "运营基础",
        goal: "理解运营的核心模块和日常工作",
        tasks: [
          {
            name: "阅读《运营之光》核心章节",
            hours: 4,
            scope: "《运营之光》中关于运营定义、内容/活动/用户运营的核心章节",
            deliverable: "一份阅读笔记和运营框架总结",
          },
          {
            name: "拆解3个成功运营案例（活动/内容/增长）",
            hours: 5,
            scope: "选取3个知名运营案例，分析目标、策略、执行、效果",
            deliverable: "3份案例拆解分析报告",
          },
          {
            name: "学习Excel数据透视表和基础图表",
            hours: 4,
            scope: "Excel数据透视表创建、字段设置、柱状图/折线图/饼图制作",
            deliverable: "用一份运营数据搭建数据透视表和图表",
          },
        ],
        related_skills: ["内容运营", "数据分析"],
        defaultDuration: "3周",
        projects: ["拆解3个成功运营案例并输出分析报告", "用Excel搭建一个运营数据透视表"],
        resources: ["《运营之光》", "运营派 yunyingpai.com"],
      },
      {
        phase: "内容与活动",
        goal: "能独立策划内容和活动方案",
        tasks: [
          {
            name: "撰写5篇不同风格的推广文案",
            hours: 6,
            scope: "情感型/功能型/故事型/痛点型/促销型五种文案风格练习",
            deliverable: "5篇不同风格的推广文案作品",
          },
          {
            name: "设计一个线上活动方案并模拟执行",
            hours: 6,
            scope: "活动目标、玩法机制、预算、传播路径、风险预案的完整设计",
            deliverable: "一份完整的线上活动方案文档",
          },
          {
            name: "学习常见活动裂变玩法",
            hours: 4,
            scope: "拼团/助力/分销/打卡等裂变玩法机制和适用场景",
            deliverable: "一份裂变玩法对比表和选型建议",
          },
        ],
        related_skills: ["内容运营", "活动策划", "文案写作"],
        defaultDuration: "3周",
        projects: ["撰写5篇不同风格推广文案并做AB对比", "设计一个完整的线上活动方案"],
        resources: ["《爆款文案》", "鸟哥笔记 niaogebiji.com"],
      },
      {
        phase: "数据与增长",
        goal: "掌握数据驱动的运营决策方法",
        tasks: [
          {
            name: "学习AARRR模型和常见增长策略",
            hours: 5,
            scope: "AARRR海盗指标、北极星指标、增长循环、留存与召回策略",
            deliverable: "一份AARRR模型学习笔记和增长策略清单",
          },
          {
            name: "用SQL/Excel分析一个用户增长数据集",
            hours: 6,
            scope: "用SQL/Excel完成留存率、漏斗、 cohort、LTV等增长分析",
            deliverable: "一份用户增长数据分析报告",
          },
          {
            name: "设计一个简单的AB测试方案",
            hours: 5,
            scope: "AB测试假设、指标定义、样本量计算、分流方案、结果判断",
            deliverable: "一份完整的AB测试设计方案文档",
          },
        ],
        related_skills: ["数据分析", "用户增长"],
        defaultDuration: "3周",
        projects: ["用AARRR模型分析一个产品增长数据集", "设计一个完整的AB测试方案"],
        resources: ["《增长黑客》", "GrowingIO增长分析社区 growingio.com"],
      },
      {
        phase: "实战项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合运营活动复盘与增长数据为完整案例",
            hours: 5,
            scope: "把前期的运营活动复盘报告、社群运营数据、内容作品合集、增长实验报告整合为一个完整的运营项目案例",
            deliverable: "一份含活动背景、数据过程、增长结论、复盘反思的运营项目文档（含数据截图）",
          },
          {
            name: "搭建公众号/小红书运营作品集",
            hours: 3,
            scope: "整理公众号或小红书账号内容矩阵，精选爆款内容截图和数据，在知乎专栏发布1篇运营复盘文章作为作品集入口",
            deliverable: "一个公众号/小红书账号链接 + 1篇知乎专栏运营复盘文章链接",
          },
          {
            name: "完成运营模拟面试（case分析+数据拆解+活动策划）",
            hours: 4,
            scope: "准备1个运营case（如新APP冷启动拉新方案）口述演练，练习1道数据拆解题（如GMV拆解），限时设计1个活动策划方案",
            deliverable: "运营case分析记录 + 数据拆解过程 + 活动策划方案文档",
          },
        ],
        related_skills: ["社群运营", "活动策划", "内容运营"],
        defaultDuration: "4周",
        projects: ["从0到1运营一个社群或公众号", "策划执行一次完整运营活动并输出复盘"],
        resources: ["《社群营销与运营》", "新榜 newrank.cn"],
      },
    ],
  },
  {
    jobName: "产品经理",
    requiredScores: {
      "产品思维": 4,
      "PRD撰写": 4,
      "用户调研": 3,
      "数据分析": 3,
      "项目管理": 3,
      "竞品分析": 3,
      "原型设计": 2
    },
    skillRefs: [
      { name: "产品思维", targetLevel: 4, gapOverride: "缺乏从需求分析到产品上线的全流程经验" },
      { name: "PRD撰写", targetLevel: 4 },
      { name: "用户调研", targetLevel: 3, gapOverride: "缺乏系统化的用户调研方法论" },
      { name: "数据分析", targetLevel: 3 },
      { name: "项目管理", targetLevel: 3 },
      { name: "竞品分析", targetLevel: 3 },
      { name: "原型设计", targetLevel: 2, gapOverride: "能用Figma/Axure表达产品想法即可" }
    ],
    baseRoadmap: [
      {
        phase: "产品思维入门",
        goal: "理解产品经理的核心职责和工作方法",
        tasks: [
          {
            name: "阅读《俞军产品方法论》和《启示录》",
            hours: 5,
            scope: "两本产品经理经典著作的核心章节，理解产品经理职责与方法论",
            deliverable: "两本书的阅读笔记和核心观点提炼",
          },
          {
            name: "拆解3个产品的功能迭代逻辑",
            hours: 5,
            scope: "选取3款产品，分析其版本迭代路线、功能取舍和用户价值",
            deliverable: "3份产品迭代逻辑拆解报告",
          },
          {
            name: "撰写一份产品分析报告",
            hours: 6,
            scope: "产品定位、用户画像、功能架构、竞品对比、优化建议",
            deliverable: "一份完整的产品分析报告",
          },
        ],
        related_skills: ["产品思维", "竞品分析"],
        defaultDuration: "3周",
        projects: ["拆解3个产品的功能迭代逻辑并输出报告", "撰写一份完整产品分析报告"],
        resources: ["《俞军产品方法论》", "《启示录：打造用户喜爱的产品》"],
      },
      {
        phase: "需求与PRD",
        goal: "掌握需求分析和PRD撰写规范",
        tasks: [
          {
            name: "学习用户故事和需求优先级排序",
            hours: 4,
            scope: "用户故事模板、INVEST原则、MoSCoW/Kano/RICE等优先级方法",
            deliverable: "一份需求分析与优先级排序方法笔记",
          },
          {
            name: "撰写3份完整PRD（含用户故事、功能说明、指标）",
            hours: 8,
            scope: "PRD结构、用户故事、功能流程图、原型、埋点指标、边界条件",
            deliverable: "3份完整的PRD文档",
          },
          {
            name: "建立个人PRD模板库",
            hours: 4,
            scope: "整理PRD通用模板、功能模块模板、指标模板等可复用资产",
            deliverable: "一份个人PRD模板库",
          },
        ],
        related_skills: ["PRD撰写", "用户调研"],
        defaultDuration: "3周",
        projects: ["撰写3份完整PRD文档", "建立个人PRD模板库"],
        resources: ["Axure原型工具 axure.com", "人人都是产品经理 woshipm.com"],
      },
      {
        phase: "数据与调研",
        goal: "能独立完成用户调研和数据驱动决策",
        tasks: [
          {
            name: "学习SQL基础和常见产品指标",
            hours: 5,
            scope: "SQL基础查询、DAU/MAU、留存率、转化漏斗、LTV等核心产品指标",
            deliverable: "一份SQL基础和产品指标笔记",
          },
          {
            name: "设计并执行5-8次用户访谈",
            hours: 6,
            scope: "访谈提纲设计、半结构化访谈技巧、用户分群、访谈记录整理",
            deliverable: "5-8次用户访谈记录和洞察总结",
          },
          {
            name: "完成一份产品数据洞察报告",
            hours: 7,
            scope: "基于真实或模拟数据，完成数据洞察、问题诊断和优化建议",
            deliverable: "一份产品数据洞察报告",
          },
        ],
        related_skills: ["数据分析", "用户调研"],
        defaultDuration: "3周",
        projects: ["设计并执行5-8次用户访谈并输出报告", "完成一份产品数据洞察报告"],
        resources: ["《用户调研方法论》", "七麦数据 qimai.cn"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合产品MVP项目文档与原型",
            hours: 5,
            scope: "把前期的PRD、竞品分析报告、用户调研报告、Figma原型、项目文档整合为一个完整产品项目案例",
            deliverable: "一份含PRD、竞品分析、用户调研结论、原型链接的产品项目复盘文档",
          },
          {
            name: "搭建飞书文档/Notion产品作品集页面",
            hours: 3,
            scope: "用飞书文档或Notion创建公开作品集页面，整理产品项目链接、PRD文档、原型demo和需求评审记录",
            deliverable: "一个可分享的作品集链接（含2个以上产品项目展示）",
          },
          {
            name: "完成产品经理模拟面试（产品case+PRD评审+竞品分析）",
            hours: 4,
            scope: "准备1个产品case（如设计某功能的产品方案）口述演练，模拟1次PRD评审答辩，限时完成1份竞品分析框架",
            deliverable: "产品case分析记录 + PRD评审答辩要点 + 竞品分析框架文档",
          },
        ],
        related_skills: ["项目管理", "原型设计", "产品思维"],
        defaultDuration: "4周",
        projects: ["从0到1设计一个产品方案并用原型实现MVP", "整理项目文档作为面试作品集"],
        resources: ["Figma原型工具 figma.com", "Teambition项目管理工具"],
      },
    ],
  },
  {
    jobName: "跨境电商运营",
    requiredScores: {
      "平台运营": 4,
      "选品与市场分析": 3,
      "海外营销": 3,
      "英语能力": 3,
      "供应链管理": 2,
      "数据分析": 3
    },
    skillRefs: [
      { name: "平台运营", targetLevel: 4 },
      { name: "选品与市场分析", targetLevel: 3 },
      { name: "海外营销", targetLevel: 3 },
      { name: "英语能力", targetLevel: 3 },
      { name: "供应链管理", targetLevel: 2 },
      { name: "数据分析", targetLevel: 3, gapOverride: "缺少用数据优化运营决策的习惯" }
    ],
    baseRoadmap: [
      {
        phase: "平台基础",
        goal: "掌握主流跨境平台的开店和运营流程",
        tasks: [
          {
            name: "注册并熟悉亚马逊/Shopee卖家后台",
            hours: 4,
            scope: "亚马逊/Shopee卖家后台注册流程、功能模块、操作规范",
            deliverable: "完成卖家账号注册并熟悉后台功能",
          },
          {
            name: "学习平台算法和排名规则",
            hours: 5,
            scope: "A9算法、listing权重、关键词排名、Shopee排名机制",
            deliverable: "一份平台算法和排名规则笔记",
          },
          {
            name: "完成一个产品listing的撰写和上架",
            hours: 6,
            scope: "标题/五点描述/详情页/关键词/图片的撰写和优化",
            deliverable: "一个完整上架的产品listing",
          },
        ],
        related_skills: ["平台运营", "英语能力"],
        defaultDuration: "3周",
        projects: ["完成一个产品listing的撰写和上架", "注册并熟悉亚马逊/Shopee卖家后台"],
        resources: ["亚马逊卖家大学 sellercentral.amazon.com", "Shopee卖家学习中心"],
      },
      {
        phase: "选品与营销",
        goal: "掌握选品方法论和海外营销渠道",
        tasks: [
          {
            name: "学习选品工具（Jungle Scout/Helium 10）",
            hours: 5,
            scope: "Jungle Scout/Helium 10核心功能、选品维度、数据分析方法",
            deliverable: "用选品工具完成一份选品分析报告",
          },
          {
            name: "研究3个品类的前100名竞品策略",
            hours: 6,
            scope: "选取3个品类，分析头部竞品的定价、review、listing、广告策略",
            deliverable: "3份品类竞品分析报告",
          },
          {
            name: "学习Facebook Ads和Google Ads基础操作",
            hours: 5,
            scope: "广告账户搭建、受众定向、素材、预算出价、数据看板",
            deliverable: "搭建一个Facebook Ads投放测试计划",
          },
        ],
        related_skills: ["选品与市场分析", "海外营销"],
        defaultDuration: "4周",
        projects: ["用Helium 10完成3个品类竞品分析", "搭建一个Facebook Ads投放测试"],
        resources: ["Jungle Scout junglescout.com", "Facebook Ads学院 facebook.com/business/learn"],
      },
      {
        phase: "数据与优化",
        goal: "能用数据驱动运营优化决策",
        tasks: [
          {
            name: "学习核心运营指标（ACOS/ROAS/转化率）",
            hours: 4,
            scope: "ACOS/ROAS/转化率/CPC/CTR等广告与运营指标定义和优化方向",
            deliverable: "一份核心运营指标笔记和优化对照表",
          },
          {
            name: "用Excel分析店铺数据并找出优化点",
            hours: 6,
            scope: "下载店铺数据，用Excel完成销售/流量/广告多维分析",
            deliverable: "一份店铺数据分析报告（含优化建议）",
          },
          {
            name: "设计一个AB测试优化listing",
            hours: 5,
            scope: "AB测试假设、变量设计、分流、数据收集与结论判断",
            deliverable: "一份listing的AB测试方案和预期效果",
          },
        ],
        related_skills: ["数据分析", "平台运营"],
        defaultDuration: "3周",
        projects: ["用Excel分析店铺数据并输出优化报告", "设计一个listing的AB测试方案"],
        resources: ["卖家精灵 selldoc.com", "《跨境电商运营实战》"],
      },
      {
        phase: "供应链与实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合选品到出单的完整跨境运营案例",
            hours: 5,
            scope: "把前期的选品分析报告、店铺运营数据、海外营销方案、供应商对比表整合为一个完整的跨境电商运营项目案例",
            deliverable: "一份含选品逻辑、运营数据、营销策略、供应链对比的运营项目复盘文档",
          },
          {
            name: "搭建店铺链接与运营复盘作品集",
            hours: 3,
            scope: "整理亚马逊/Shopify店铺链接和运营数据截图，撰写1篇跨境运营复盘文档作为作品集入口",
            deliverable: "一个店铺公开链接 + 1篇跨境运营复盘文档链接",
          },
          {
            name: "完成跨境电商模拟面试（选品case+平台运营+英语口语）",
            hours: 4,
            scope: "准备1个选品case（如某品类市场分析）口述演练，复习平台规则和物流FBA知识，限时完成1段英语自我介绍和产品介绍",
            deliverable: "选品case分析记录 + 平台运营知识笔记 + 英语口语录音",
          },
        ],
        related_skills: ["供应链管理", "选品与市场分析"],
        defaultDuration: "4周",
        projects: ["完成一个产品从选品到出单的完整流程", "联系2-3家供应商并整理报价对比"],
        resources: ["1688采购平台 1688.com", "亚马逊FBA官方指南"],
      },
    ],
  },
  {
    jobName: "新媒体运营",
    requiredScores: {
      "内容策划": 4,
      "平台运营": 3,
      "文案写作": 3,
      "视频剪辑": 3,
      "数据分析": 3,
      "社群运营": 2
    },
    skillRefs: [
      { name: "内容策划", targetLevel: 4 },
      { name: "平台运营", targetLevel: 3, gapOverride: "对各平台算法和运营规则理解不深" },
      { name: "文案写作", targetLevel: 3, gapOverride: "营销文案和标题撰写技巧需提升" },
      { name: "视频剪辑", targetLevel: 3 },
      { name: "数据分析", targetLevel: 3, gapOverride: "缺少用数据优化内容方向的习惯" },
      { name: "社群运营", targetLevel: 2, gapOverride: "社群管理和粉丝互动经验有限" }
    ],
    baseRoadmap: [
      {
        phase: "内容与平台基础",
        goal: "理解新媒体运营核心逻辑和各平台特点",
        tasks: [
          {
            name: "阅读《爆款文案》和《运营之光》",
            hours: 4,
            scope: "两本书中关于文案写作和新媒体运营的核心章节",
            deliverable: "两本书的阅读笔记和核心方法提炼",
          },
          {
            name: "分析3个头部账号的内容策略",
            hours: 5,
            scope: "选取3个头部账号，分析定位、选题、内容结构、更新频率、互动",
            deliverable: "3份头部账号内容策略分析报告",
          },
          {
            name: "在小红书/公众号发布5篇内容",
            hours: 6,
            scope: "选题、标题、正文、配图、标签的全流程实操",
            deliverable: "5篇已发布的内容作品",
          },
        ],
        related_skills: ["内容策划", "文案写作"],
        defaultDuration: "3周",
        projects: ["分析3个头部账号并输出内容策略报告", "在小红书/公众号发布5篇内容"],
        resources: ["《爆款文案》", "新榜 newrank.cn"],
      },
      {
        phase: "视频与视觉",
        goal: "掌握短视频制作和视觉内容创作",
        tasks: [
          {
            name: "学习剪映/Premiere基础操作",
            hours: 5,
            scope: "剪映/Premiere剪辑、转场、字幕、配乐、调色基础操作",
            deliverable: "一份剪辑工具操作笔记和示例视频",
          },
          {
            name: "拍摄并剪辑3条短视频",
            hours: 7,
            scope: "选题、脚本、拍摄、剪辑、封面、发布的完整短视频流程",
            deliverable: "3条已发布的短视频作品",
          },
          {
            name: "学习封面设计和标题优化技巧",
            hours: 4,
            scope: "封面构图/配色/文字、标题套路与平台适配",
            deliverable: "一套封面模板和标题优化方案",
          },
        ],
        related_skills: ["视频剪辑", "内容策划"],
        defaultDuration: "3周",
        projects: ["拍摄并剪辑3条短视频", "设计一套封面模板和标题优化方案"],
        resources: ["剪映官方教程", "B站PR剪辑教程"],
      },
      {
        phase: "数据与增长",
        goal: "能用数据驱动内容优化和粉丝增长",
        tasks: [
          {
            name: "学习各平台核心指标（完播率/互动率/涨粉率）",
            hours: 4,
            scope: "小红书/抖音/公众号的核心指标定义、计算和优化方向",
            deliverable: "一份平台核心指标对照表和优化建议",
          },
          {
            name: "用数据分析优化3条内容",
            hours: 6,
            scope: "基于数据找问题，优化选题/标题/封面/结构并对比效果",
            deliverable: "3条内容优化前后数据对比报告",
          },
          {
            name: "设计一个涨粉活动方案",
            hours: 5,
            scope: "活动目标、玩法、奖励、传播路径、预算、风险",
            deliverable: "一份完整的涨粉活动方案",
          },
        ],
        related_skills: ["数据分析", "平台运营"],
        defaultDuration: "3周",
        projects: ["用数据优化3条内容并对比效果", "设计一个完整的涨粉活动方案"],
        resources: ["蝉妈妈数据平台 canmama.com", "《增长黑客》"],
      },
      {
        phase: "实战项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合内容矩阵与涨粉复盘为完整运营案例",
            hours: 5,
            scope: "把前期的内容矩阵合集、账号运营数据、爆款内容分析、涨粉复盘报告整合为一个完整的新媒体运营项目案例",
            deliverable: "一份含内容规划、数据表现、爆款拆解、涨粉策略的运营项目复盘文档（含数据截图）",
          },
          {
            name: "搭建小红书/公众号/抖音账号作品集",
            hours: 3,
            scope: "整理小红书/公众号/抖音账号链接，精选爆款内容截图和数据，制作一份可分享的账号作品集介绍文档",
            deliverable: "一个新媒体账号链接 + 一份账号作品集介绍文档（含3条以上爆款内容展示）",
          },
          {
            name: "完成新媒体运营模拟面试（内容case+数据分析+文案测试）",
            hours: 4,
            scope: "准备1个内容策划case（如某品牌新品小红书种草方案）口述演练，练习1道账号数据分析题，限时完成1篇文案写作测试",
            deliverable: "内容策划case记录 + 数据分析过程 + 文案测试作品",
          },
        ],
        related_skills: ["社群运营", "内容策划", "平台运营"],
        defaultDuration: "5周",
        projects: ["从0到1运营一个新媒体账号并产出20+内容", "输出完整运营复盘报告"],
        resources: ["小红书创作中心", "微信公众号运营指南"],
      },
    ],
  },
  {
    jobName: "翻译/本地化",
    requiredScores: {
      "翻译能力": 4,
      "语言能力（外语）": 4,
      "CAT工具": 3,
      "本地化流程": 3,
      "领域知识": 3,
      "排版与格式": 2
    },
    skillRefs: [
      { name: "翻译能力", targetLevel: 4 },
      { name: "语言能力（外语）", targetLevel: 4 },
      { name: "CAT工具", targetLevel: 3 },
      { name: "本地化流程", targetLevel: 3 },
      { name: "领域知识", targetLevel: 3 },
      { name: "排版与格式", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "翻译基础",
        goal: "建立系统的翻译方法论和语言功底",
        tasks: [
          {
            name: "学习《非文学翻译理论与实践》",
            hours: 5,
            scope: "书中关于翻译标准、方法、英汉对比的核心章节",
            deliverable: "一份读书笔记和翻译方法论总结",
          },
          {
            name: "每天完成500字翻译练习",
            hours: 6,
            scope: "每日选取不同领域文本进行翻译练习并自校",
            deliverable: "积累一份每日翻译练习作品集",
          },
          {
            name: "建立个人术语库",
            hours: 4,
            scope: "用Excel/Trados建立术语库，按领域分类管理",
            deliverable: "一份结构化的个人术语库",
          },
        ],
        related_skills: ["翻译能力", "语言能力（外语）"],
        defaultDuration: "4周",
        projects: ["每天完成500字翻译练习积累作品", "建立个人术语库"],
        resources: ["《非文学翻译理论与实践》", "中国日报英语点津 chinadaily.com.cn"],
      },
      {
        phase: "工具与流程",
        goal: "掌握CAT工具和本地化标准流程",
        tasks: [
          {
            name: "学习Trados/memoQ基本操作",
            hours: 5,
            scope: "Trados/memoQ项目创建、翻译记忆库、术语库、QA检查",
            deliverable: "一份CAT工具操作笔记和示例项目",
          },
          {
            name: "了解本地化行业标准（LISA/QA模型）",
            hours: 4,
            scope: "LISA QA Model、本地化流程、DQF/MQM质量评估模型",
            deliverable: "一份本地化QA标准笔记",
          },
          {
            name: "完成一个模拟本地化项目",
            hours: 6,
            scope: "从文件准备、翻译、校对、QA到交付的完整本地化流程",
            deliverable: "一个完整的本地化项目交付物",
          },
        ],
        related_skills: ["CAT工具", "本地化流程"],
        defaultDuration: "3周",
        projects: ["用Trados完成一个模拟本地化项目", "整理一份本地化QA检查清单"],
        resources: ["Trados官方文档", "memoQ学习中心"],
      },
      {
        phase: "领域专精",
        goal: "在1-2个垂直领域积累翻译经验",
        tasks: [
          {
            name: "选择一个细分领域深入学习",
            hours: 5,
            scope: "在IT/医学/法律/财经等领域中选一个，学习领域知识和术语",
            deliverable: "一份领域学习笔记和术语清单",
          },
          {
            name: "翻译5篇该领域专业文章",
            hours: 7,
            scope: "选取5篇垂直领域原文，完成翻译并自校、互校",
            deliverable: "5篇专业领域翻译作品",
          },
          {
            name: "建立该领域术语表和翻译记忆库",
            hours: 5,
            scope: "整理领域术语、常用表达、句式模板，建立可复用资产",
            deliverable: "一份领域术语表和翻译记忆库",
          },
        ],
        related_skills: ["领域知识"],
        defaultDuration: "3周",
        projects: ["翻译5篇垂直领域专业文章", "建立该领域术语表和翻译记忆库"],
        resources: ["Termium术语库", "ProZ译者社区 proz.com"],
      },
      {
        phase: "实战与接单",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合翻译作品集与术语库为完整项目案例",
            hours: 5,
            scope: "把前期的翻译作品集、领域术语表、TM翻译记忆库、CAT工具项目文件整合为一个完整的翻译本地化项目案例",
            deliverable: "一份含双语对照译文、术语表、TM记忆库文件的项目交付包",
          },
          {
            name: "搭建翻译平台主页与个人作品集文档",
            hours: 3,
            scope: "在ProZ/翻译平台完善个人主页，整理翻译作品集文档（含领域、字数、客户评价），制作可分享的作品集入口",
            deliverable: "一个翻译平台主页链接 + 一份个人翻译作品集文档",
          },
          {
            name: "完成翻译模拟测试（试译题+语言能力+CAT工具操作）",
            hours: 4,
            scope: "限时完成1篇500字试译题，准备1段外语自我介绍口述，演示CAT工具（Trados/memoQ）项目创建和TM应用操作",
            deliverable: "试译题译文 + 外语自我介绍录音 + CAT工具操作演示记录",
          },
        ],
        related_skills: ["排版与格式", "翻译能力", "领域知识"],
        defaultDuration: "4周",
        projects: ["在翻译平台完成3-5个小项目", "整理个人翻译作品集"],
        resources: ["CATTI考试官网 catticenter.com", "ProZ翻译接单平台 proz.com"],
      },
    ],
  },
  {
    jobName: "教师/教研",
    requiredScores: {
      "教学设计": 4,
      "学科知识": 4,
      "课堂管理": 3,
      "教育技术": 3,
      "学生评估": 3,
      "沟通表达": 3,
      "教育心理学": 2
    },
    skillRefs: [
      { name: "教学设计", targetLevel: 4 },
      { name: "学科知识", targetLevel: 4 },
      { name: "课堂管理", targetLevel: 3 },
      { name: "教育技术", targetLevel: 3 },
      { name: "学生评估", targetLevel: 3 },
      { name: "沟通表达", targetLevel: 3 },
      { name: "教育心理学", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "教学基础",
        goal: "掌握教学设计核心方法论和学科知识体系",
        tasks: [
          {
            name: "学习布鲁姆教学目标分类法",
            hours: 4,
            scope: "布鲁姆认知层次（记忆/理解/应用/分析/评价/创造）和教学目标编写",
            deliverable: "一份布鲁姆分类法笔记和目标编写示例",
          },
          {
            name: "编写3份完整教案（含目标/活动/评估）",
            hours: 7,
            scope: "教学目标、教学活动、时间分配、评估方式的完整教案设计",
            deliverable: "3份完整教案文档",
          },
          {
            name: "观看10节名师课堂并做教学分析",
            hours: 5,
            scope: "观看名师课堂视频，分析教学结构、互动设计、提问技巧",
            deliverable: "10节名师课堂的教学分析笔记",
          },
        ],
        related_skills: ["教学设计", "学科知识"],
        defaultDuration: "3周",
        projects: ["编写3份完整教案", "观看10节名师课堂并输出教学分析"],
        resources: ["《教学设计原理》", "国家中小学智慧教育平台 smart-edu.cn"],
      },
      {
        phase: "课堂与管理",
        goal: "提升课堂管理和师生互动能力",
        tasks: [
          {
            name: "学习课堂管理5种常用策略",
            hours: 4,
            scope: "规则建立、正面强化、分组管理、冲突处理、注意力引导",
            deliverable: "一份课堂管理策略笔记",
          },
          {
            name: "设计3个互动教学活动",
            hours: 5,
            scope: "提问、小组讨论、角色扮演、游戏化等互动活动设计",
            deliverable: "3个互动教学活动方案",
          },
          {
            name: "模拟15分钟微课并录制复盘",
            hours: 6,
            scope: "选题、设计、试讲、录制、自我复盘与改进",
            deliverable: "一段15分钟微课视频和复盘报告",
          },
        ],
        related_skills: ["课堂管理", "沟通表达"],
        defaultDuration: "3周",
        projects: ["设计3个互动教学活动方案", "模拟15分钟微课并录制复盘"],
        resources: ["《课堂管理策略》", "一师一优课 1s1k.eduyun.cn"],
      },
      {
        phase: "评估与技术",
        goal: "掌握学情分析方法和教育技术工具",
        tasks: [
          {
            name: "学习形成性评估和总结性评估设计",
            hours: 5,
            scope: "形成性/总结性评估的区别、方法、题型设计与评分量规",
            deliverable: "一份评估设计方法和示例量规",
          },
          {
            name: "使用1-2个在线教学平台（ClassIn/雨课堂）",
            hours: 5,
            scope: "ClassIn/雨课堂的建课、互动、作业、数据分析功能",
            deliverable: "在平台搭建一门在线课程",
          },
          {
            name: "设计一套学情分析和跟踪方案",
            hours: 6,
            scope: "学情数据采集、分析维度、跟踪机制、干预策略",
            deliverable: "一套学情分析和跟踪方案文档",
          },
        ],
        related_skills: ["学生评估", "教育技术"],
        defaultDuration: "3周",
        projects: ["设计一套学情分析和跟踪方案", "用ClassIn/雨课堂设计一次在线教学"],
        resources: ["雨课堂 yuketang.cn", "《学习评估与测量》"],
      },
      {
        phase: "实习与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合教案课件与教学反思为完整教学案例",
            hours: 5,
            scope: "把前期的教案、教学反思、PPT课件、学生评估报告整合为一个完整的教学实践项目案例",
            deliverable: "一份含教学设计、课件截图、课堂反思、学生反馈的教学项目档案",
          },
          {
            name: "搭建教学档案袋（portfolio）作品集",
            hours: 3,
            scope: "整理教学档案袋，包含教案样本、课件作品、教学反思、学生评价和教师资格证明，制作可分享的作品集文档",
            deliverable: "一份完整的教学档案袋文档（含3个以上教学单元展示）",
          },
          {
            name: "完成教师模拟面试（试讲+教育理论+课堂管理）",
            hours: 5,
            scope: "准备1节15分钟模拟试讲（含教案和板书设计），复习教育心理学和教学理论高频问答，准备2个课堂管理情景题应对方案",
            deliverable: "试讲教案和录音 + 教育理论自评笔记 + 课堂管理情景应对方案",
          },
        ],
        related_skills: ["教育心理学", "教学设计", "课堂管理"],
        defaultDuration: "5周",
        projects: ["完成20课时教学实践并整理反思", "准备教师资格证考试"],
        resources: ["中小学教师资格考试网 ntce.neea.edu.cn", "《教育心理学》"],
      },
    ],
  },
  {
    jobName: "UI/UX设计师",
    requiredScores: {
      "设计工具": 4,
      "交互设计": 4,
      "视觉设计": 4,
      "用户研究": 3,
      "设计系统": 3,
      "前端基础": 2
    },
    skillRefs: [
      { name: "设计工具", targetLevel: 4 },
      { name: "交互设计", targetLevel: 4 },
      { name: "视觉设计", targetLevel: 4 },
      { name: "用户研究", targetLevel: 3 },
      { name: "设计系统", targetLevel: 3 },
      { name: "前端基础", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "工具与视觉基础",
        goal: "熟练掌握设计工具和视觉设计原则",
        tasks: [
          {
            name: "完成Figma官方教程和高级技巧学习",
            hours: 5,
            scope: "Figma基础操作、组件、Auto Layout、Variants、原型交互",
            deliverable: "完成Figma官方教程并整理学习笔记",
          },
          {
            name: "临摹5个优秀App的界面设计",
            hours: 7,
            scope: "选取5个优秀App界面，用Figma还原，掌握布局和细节",
            deliverable: "5个临摹的App界面Figma源文件",
          },
          {
            name: "学习排版4原则和配色理论",
            hours: 4,
            scope: "对比/重复/对齐/亲密性四原则、配色原理与色彩心理学",
            deliverable: "一份排版和配色理论笔记及示例",
          },
        ],
        related_skills: ["设计工具", "视觉设计"],
        defaultDuration: "3周",
        projects: ["临摹5个优秀App界面设计", "用Figma完成一个完整界面的视觉设计"],
        resources: ["Figma官方教程 figma.com/learn", "《写给大家看的设计书》"],
      },
      {
        phase: "交互与体验",
        goal: "掌握交互设计方法论和用户体验原则",
        tasks: [
          {
            name: "学习《设计心理学》和尼尔森可用性原则",
            hours: 5,
            scope: "设计心理学核心概念、尼尔森10大可用性启发式",
            deliverable: "一份读书笔记和可用性原则清单",
          },
          {
            name: "设计3个常见交互流程（注册/支付/搜索）",
            hours: 6,
            scope: "注册/支付/搜索流程的状态、异常、边界、交互细节设计",
            deliverable: "3个交互流程的Figma原型和说明",
          },
          {
            name: "完成一次可用性测试并输出报告",
            hours: 6,
            scope: "可用性测试招募、任务设计、执行、记录、问题分析",
            deliverable: "一份可用性测试报告",
          },
        ],
        related_skills: ["交互设计", "用户研究"],
        defaultDuration: "3周",
        projects: ["设计3个常见交互流程", "完成一次可用性测试并输出报告"],
        resources: ["《设计心理学》", "NN/g可用性指南 nngroup.com"],
      },
      {
        phase: "设计系统",
        goal: "理解设计系统的构建和组件化思维",
        tasks: [
          {
            name: "学习Material Design和Ant Design设计规范",
            hours: 5,
            scope: "两大设计规范的组件、层级、动效、响应式规则",
            deliverable: "一份设计规范对比学习笔记",
          },
          {
            name: "在Figma中搭建一个基础组件库",
            hours: 6,
            scope: "按钮/输入框/卡片等基础组件的Variants、状态、文档",
            deliverable: "一个Figma基础组件库源文件",
          },
          {
            name: "设计一套完整的色彩/字体/间距规范",
            hours: 5,
            scope: "色彩Token、字体层级、间距Scale、命名规范",
            deliverable: "一套完整的设计规范文档",
          },
        ],
        related_skills: ["设计系统", "视觉设计"],
        defaultDuration: "3周",
        projects: ["在Figma中搭建一个基础组件库", "设计一套完整的色彩/字体/间距规范"],
        resources: ["Material Design material.io", "Ant Design设计规范 ant.design"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合设计稿与设计说明为完整设计项目案例",
            hours: 6,
            scope: "把前期的Figma设计稿、设计规范、用户研究报告、可交互原型、设计说明文档整合为一个完整的UI/UX设计项目案例",
            deliverable: "一份含设计稿、设计规范、用户研究结论、设计说明的完整项目展示文档",
          },
          {
            name: "搭建Behance/站酷设计作品集",
            hours: 4,
            scope: "在Behance或站酷发布设计作品集，整理3个以上项目展示（含设计过程、最终稿、设计说明），制作可分享的作品集入口",
            deliverable: "一个Behance/站酷作品集链接（含3个以上项目展示）",
          },
          {
            name: "完成UI/UX设计师模拟面试（设计challenge+作品讲解+设计理论）",
            hours: 5,
            scope: "限时完成1个设计challenge（如 redesign某APP页面），准备作品集项目讲解口述，复习交互设计原则和设计系统理论",
            deliverable: "设计challenge作品 + 作品集讲解录音 + 设计理论自评笔记",
          },
        ],
        related_skills: ["前端基础", "交互设计", "用户研究"],
        defaultDuration: "4周",
        projects: ["从用户研究到视觉交付完成一个完整设计项目", "整理个人作品集"],
        resources: ["Dribbble设计社区 dribbble.com", "站酷 zcool.com.cn"],
      },
    ],
  },
  {
    jobName: "人力资源专员",
    requiredScores: {
      "招聘与选拔": 4,
      "员工关系": 3,
      "培训发展": 3,
      "薪酬福利": 3,
      "绩效管理": 3,
      "HR数据分析": 2
    },
    skillRefs: [
      { name: "招聘与选拔", targetLevel: 4 },
      { name: "员工关系", targetLevel: 3 },
      { name: "培训发展", targetLevel: 3 },
      { name: "薪酬福利", targetLevel: 3 },
      { name: "绩效管理", targetLevel: 3 },
      { name: "HR数据分析", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "HR基础",
        goal: "理解人力资源六大模块和核心职能",
        tasks: [
          {
            name: "阅读《人力资源管理》教材核心章节",
            hours: 5,
            scope: "HR六大模块、人力资源规划、组织设计等核心章节",
            deliverable: "一份教材核心章节阅读笔记",
          },
          {
            name: "学习劳动法和劳动合同管理基础",
            hours: 5,
            scope: "劳动法核心条款、劳动合同签订/变更/解除、用工风险",
            deliverable: "一份劳动法学习笔记和劳动合同模板",
          },
          {
            name: "了解HRBP/COE/SSC三支柱模型",
            hours: 4,
            scope: "三支柱模型的职能划分、协作模式、适用场景",
            deliverable: "一份三支柱模型分析报告",
          },
        ],
        related_skills: ["员工关系", "招聘与选拔"],
        defaultDuration: "3周",
        projects: ["整理HRBP/COE/SSC三支柱模型分析报告", "学习劳动法并输出劳动合同模板"],
        resources: ["《人力资源管理》", "三茅人力资源网 sanmao.com"],
      },
      {
        phase: "招聘与培训",
        goal: "掌握招聘全流程和培训体系搭建",
        tasks: [
          {
            name: "学习JD撰写和简历筛选方法",
            hours: 5,
            scope: "JD结构、岗位画像、简历筛选维度和STAR法则",
            deliverable: "一份JD撰写模板和简历筛选清单",
          },
          {
            name: "设计一套结构化面试题库",
            hours: 6,
            scope: "结构化面试设计、行为面试题、能力评估量表",
            deliverable: "一套结构化面试题库（含评分标准）",
          },
          {
            name: "设计一个新员工入职培训方案",
            hours: 6,
            scope: "入职培训目标、内容、节奏、考核、反馈机制",
            deliverable: "一份完整的新员工入职培训方案",
          },
        ],
        related_skills: ["招聘与选拔", "培训发展"],
        defaultDuration: "3周",
        projects: ["设计一套结构化面试题库", "设计一个新员工入职培训方案"],
        resources: ["BOSS直聘招聘平台", "《招聘与面试技巧》"],
      },
      {
        phase: "绩效与薪酬",
        goal: "理解绩效管理和薪酬体系设计",
        tasks: [
          {
            name: "学习KPI和OKR的制定方法",
            hours: 5,
            scope: "KPI设计原则、OKR目标与关键结果、制定与复盘流程",
            deliverable: "一份KPI和OKR制定方法笔记和示例",
          },
          {
            name: "了解常见薪酬结构（基本/绩效/股权）",
            hours: 4,
            scope: "薪酬构成、绩效工资、股权激励、薪酬带宽设计",
            deliverable: "一份薪酬结构学习笔记",
          },
          {
            name: "用Excel做一份薪酬市场对标分析",
            hours: 6,
            scope: "薪酬调研数据、分位值、对标分析、薪酬矩阵",
            deliverable: "一份Excel薪酬市场对标分析报告",
          },
        ],
        related_skills: ["绩效管理", "薪酬福利"],
        defaultDuration: "3周",
        projects: ["用Excel做一份薪酬市场对标分析", "为某部门设计一套OKR方案"],
        resources: ["《OKR：源于英特尔和谷歌的目标管理利器》", "薪酬网 xinzhilu.org"],
      },
      {
        phase: "实战与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合招聘项目与HR数据分析为完整案例",
            hours: 5,
            scope: "把前期的招聘项目复盘、HR数据分析报告、培训方案、员工关系案例整合为一个完整的HR工作项目案例",
            deliverable: "一份含招聘流程、数据看板、培训方案、案例处理的HR项目复盘文档",
          },
          {
            name: "搭建HR工作案例库与LinkedIn作品集",
            hours: 3,
            scope: "整理HR工作案例库（脱敏处理），完善LinkedIn个人主页展示HR项目经历和专业技能，制作可分享的作品集入口",
            deliverable: "一份HR工作案例库文档 + 一个完善的LinkedIn主页链接",
          },
          {
            name: "完成HR模拟面试（情景题+案例分析+数据分析）",
            hours: 4,
            scope: "准备2个HR情景题应对方案（如员工冲突处理），限时完成1个招聘案例分析，练习1道HR数据分析师分析题",
            deliverable: "情景题应对方案 + 招聘案例分析记录 + HR数据分析过程",
          },
        ],
        related_skills: ["HR数据分析", "招聘与选拔"],
        defaultDuration: "4周",
        projects: ["完成1个完整招聘项目并复盘", "整理HR工作模板和案例库"],
        resources: ["企业人力资源管理师考试", "HRTech中国 hrtechchina.com"],
      },
    ],
  },
  {
    jobName: "财务分析师",
    requiredScores: {
      "财务报表分析": 4,
      "Excel/财务建模": 4,
      "预算管理": 3,
      "行业分析": 3,
      "成本管理": 3,
      "数据可视化": 2
    },
    skillRefs: [
      { name: "财务报表分析", targetLevel: 4 },
      { name: "Excel/财务建模", targetLevel: 4 },
      { name: "预算管理", targetLevel: 3 },
      { name: "行业分析", targetLevel: 3 },
      { name: "成本管理", targetLevel: 3 },
      { name: "数据可视化", targetLevel: 2, gapOverride: "用图表呈现财务洞察的能力可提升" }
    ],
    baseRoadmap: [
      {
        phase: "财务基础",
        goal: "深入理解三张财务报表和核心指标",
        tasks: [
          {
            name: "系统学习资产负债表/利润表/现金流量表",
            hours: 6,
            scope: "三张报表的结构、勾稽关系、编制原理和分析要点",
            deliverable: "一份三张报表学习笔记和勾稽关系图",
          },
          {
            name: "阅读5家上市公司的年报并做分析",
            hours: 7,
            scope: "选取5家上市公司年报，分析财务状况、经营成果和风险",
            deliverable: "5份上市公司年报分析报告",
          },
          {
            name: "掌握ROE/ROA/毛利率等核心指标计算",
            hours: 5,
            scope: "盈利/营运/偿债/成长四大类指标的计算和经济含义",
            deliverable: "一份核心财务指标计算模板",
          },
        ],
        related_skills: ["财务报表分析"],
        defaultDuration: "4周",
        projects: ["阅读5家上市公司年报并输出分析报告", "搭建核心财务指标计算模板"],
        resources: ["巨潮资讯网 cninfo.com.cn", "《手把手教你读财报》"],
      },
      {
        phase: "Excel与建模",
        goal: "掌握财务建模和高级Excel技巧",
        tasks: [
          {
            name: "学习VLOOKUP/INDEX-MATCH/数据透视表",
            hours: 5,
            scope: "VLOOKUP/INDEX-MATCH查找、数据透视表高级用法、数组公式",
            deliverable: "一份Excel高级函数练习文件",
          },
          {
            name: "搭建一个DCF估值模型",
            hours: 7,
            scope: "自由现金流预测、WACC计算、终值、估值敏感性分析",
            deliverable: "一个完整的DCF估值模型Excel文件",
          },
          {
            name: "学习Power Query自动化数据处理",
            hours: 5,
            scope: "Power Query数据导入、清洗、合并、自动化刷新",
            deliverable: "一个用Power Query自动化的财务数据处理流程",
          },
        ],
        related_skills: ["Excel/财务建模"],
        defaultDuration: "3周",
        projects: ["搭建一个DCF估值模型", "用Power Query自动化处理财务数据"],
        resources: ["《财务建模实用指南》", "Excel Home论坛 excelhome.net"],
      },
      {
        phase: "预算与成本",
        goal: "掌握全面预算和成本管理方法",
        tasks: [
          {
            name: "学习零基预算和滚动预算编制方法",
            hours: 5,
            scope: "零基预算原理、滚动预算周期、预算编制流程和模板",
            deliverable: "一份预算编制方法和模板",
          },
          {
            name: "完成一个模拟的全面预算方案",
            hours: 7,
            scope: "销售/生产/费用/现金流预算的完整编制和汇总",
            deliverable: "一份完整的模拟全面预算方案",
          },
          {
            name: "学习标准成本法和作业成本法",
            hours: 5,
            scope: "标准成本差异分析、作业成本法（ABC）的核算和适用场景",
            deliverable: "一份成本法学习笔记和示例计算",
          },
        ],
        related_skills: ["预算管理", "成本管理"],
        defaultDuration: "3周",
        projects: ["完成一个模拟的全面预算方案", "用作业成本法分析一个产品成本"],
        resources: ["《全面预算管理》", "管理会计俱乐部"],
      },
      {
        phase: "行业分析与实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合财务模型与行业研究报告为完整分析案例",
            hours: 6,
            scope: "把前期的财务分析报告、Excel财务模型、行业研究报告、可视化看板整合为一个完整的财务分析项目案例",
            deliverable: "一份含财务模型、行业分析、可视化看板、投资建议的完整分析报告",
          },
          {
            name: "搭建分析报告作品集（Wind截图+报告文档）",
            hours: 3,
            scope: "整理Wind/Choice终端分析截图和财务分析报告文档，制作可分享的作品集入口展示研究能力",
            deliverable: "一份含3个以上分析项目的作品集文档（含终端截图和研究报告）",
          },
          {
            name: "完成财务分析师模拟面试（建模题+行业case+会计知识）",
            hours: 5,
            scope: "限时搭建1个简易财务模型（如DCF估值），准备1个行业分析case口述（如某赛道投资逻辑），复习三张报表和会计准则高频题",
            deliverable: "财务模型Excel + 行业case分析记录 + 会计知识自评笔记",
          },
        ],
        related_skills: ["行业分析", "数据可视化"],
        defaultDuration: "4周",
        projects: ["完成一个行业深度研究报告", "对比分析3家同行公司财务数据"],
        resources: ["CPA考试官网 cpa.org.cn", "万得Wind金融终端"],
      },
    ],
  },
  {
    jobName: "嵌入式开发工程师",
    requiredScores: {
      "C/C++编程": 4,
      "微控制器开发": 4,
      "RTOS": 3,
      "硬件基础": 3,
      "通信协议": 3,
      "Linux驱动": 2
    },
    skillRefs: [
      { name: "C/C++编程", targetLevel: 4 },
      { name: "微控制器开发", targetLevel: 4 },
      { name: "RTOS", targetLevel: 3 },
      { name: "硬件基础", targetLevel: 3 },
      { name: "通信协议", targetLevel: 3 },
      { name: "Linux驱动", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "C语言与MCU基础",
        goal: "扎实掌握C语言和微控制器开发基础",
        tasks: [
          {
            name: "复习C语言指针/结构体/位运算",
            hours: 5,
            scope: "指针与数组、结构体内存布局、位运算和寄存器操作",
            deliverable: "一份C语言核心语法复习笔记和示例代码",
          },
          {
            name: "学习STM32 GPIO/定时器/中断编程",
            hours: 6,
            scope: "STM32 HAL库、GPIO配置、定时器、外部中断、NVIC",
            deliverable: "一份STM32基础外设编程笔记和示例代码",
          },
          {
            name: "完成LED/按键/串口基础实验",
            hours: 6,
            scope: "LED闪烁、按键检测、串口收发的完整实验",
            deliverable: "3个基础实验的工程代码和现象记录",
          },
        ],
        related_skills: ["C/C++编程", "微控制器开发"],
        defaultDuration: "4周",
        projects: ["完成STM32 LED/按键/串口基础实验", "用C语言实现一个嵌入式通信协议"],
        resources: ["正点原子STM32教程", "《C和指针》"],
      },
      {
        phase: "外设与协议",
        goal: "掌握常用外设和通信协议开发",
        tasks: [
          {
            name: "学习I2C/SPI/UART协议和编程",
            hours: 6,
            scope: "I2C/SPI/UART协议原理、时序、HAL库驱动编程",
            deliverable: "一份通信协议学习笔记和驱动代码",
          },
          {
            name: "完成传感器数据采集项目",
            hours: 7,
            scope: "选用温湿度/光照等传感器，完成数据采集、处理和串口输出",
            deliverable: "一个传感器数据采集项目工程代码",
          },
          {
            name: "学习ADC/DMA/PWM高级外设",
            hours: 5,
            scope: "ADC采样、DMA传输、PWM输出的原理和配置",
            deliverable: "一份高级外设学习笔记和示例代码",
          },
        ],
        related_skills: ["通信协议", "微控制器开发"],
        defaultDuration: "3周",
        projects: ["完成一个传感器数据采集项目", "实现I2C/SPI/UART通信驱动"],
        resources: ["STM32 HAL库官方文档", "野火嵌入式论坛 firebbs.net"],
      },
      {
        phase: "RTOS与硬件",
        goal: "掌握RTOS应用开发和硬件基础",
        tasks: [
          {
            name: "学习FreeRTOS任务/队列/信号量",
            hours: 6,
            scope: "FreeRTOS任务创建、调度、队列、信号量、互斥量",
            deliverable: "一份FreeRTOS学习笔记和示例代码",
          },
          {
            name: "用RTOS实现一个多任务项目",
            hours: 7,
            scope: "用FreeRTOS实现多任务调度、任务间通信的综合项目",
            deliverable: "一个FreeRTOS多任务项目工程代码",
          },
          {
            name: "学习基本电路原理和原理图阅读",
            hours: 5,
            scope: "电阻/电容/电感、基本电路定理、原理图符号和阅读方法",
            deliverable: "一份电路基础笔记和原理图阅读记录",
          },
        ],
        related_skills: ["RTOS", "硬件基础"],
        defaultDuration: "3周",
        projects: ["用FreeRTOS实现一个多任务项目", "阅读并分析一份原理图"],
        resources: ["FreeRTOS官方文档 freertos.org", "《嵌入式实时操作系统》"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合嵌入式项目代码与硬件文档为完整案例",
            hours: 6,
            scope: "把前期的嵌入式项目代码、硬件设计文档、驱动代码、测试报告整合为一个完整的嵌入式开发项目案例",
            deliverable: "一份含代码仓库链接、硬件原理图、驱动源码、测试报告的项目文档",
          },
          {
            name: "搭建GitHub仓库与技术博客作品集",
            hours: 3,
            scope: "在GitHub整理嵌入式项目仓库（含README和电路图），在CSDN/掘金发布2篇嵌入式技术博客，整理可分享的作品集入口",
            deliverable: "一个GitHub仓库链接 + 2篇嵌入式技术博客链接",
          },
          {
            name: "完成嵌入式模拟面试（C语言+RTOS+硬件+项目讲解）",
            hours: 5,
            scope: "复习C语言指针/内存管理高频题，练习RTOS任务调度和中断原理问答，准备硬件原理和通信协议（I2C/SPI/UART）讲解，口述项目方案",
            deliverable: "C语言题答案 + RTOS原理笔记 + 硬件知识自评 + 项目讲解录音",
          },
        ],
        related_skills: ["Linux驱动", "C/C++编程", "通信协议"],
        defaultDuration: "4周",
        projects: ["设计并实现一个物联网终端设备", "整理项目文档和技术博客"],
        resources: ["Keil官方文档 keil.com", "正点原子论坛 openedv.com"],
      },
    ],
  },
  {
    jobName: "机械设计工程师",
    requiredScores: {
      "CAD建模": 4,
      "机械原理": 4,
      "工程材料": 3,
      "有限元分析": 3,
      "制造工艺": 3,
      "GD&T": 2
    },
    skillRefs: [
      { name: "CAD建模", targetLevel: 4 },
      { name: "机械原理", targetLevel: 4 },
      { name: "工程材料", targetLevel: 3 },
      { name: "有限元分析", targetLevel: 3 },
      { name: "制造工艺", targetLevel: 3 },
      { name: "GD&T", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "CAD与建模基础",
        goal: "熟练掌握三维建模软件和机械制图规范",
        tasks: [
          {
            name: "系统学习SolidWorks/Creo建模和装配",
            hours: 6,
            scope: "草图、特征建模、装配体、爆炸图、工程图基础",
            deliverable: "一份建模软件学习笔记和示例文件",
          },
          {
            name: "完成5个零件的三维建模和工程图",
            hours: 7,
            scope: "选取5个典型零件，完成三维建模和符合国标的工程图",
            deliverable: "5个零件的三维模型和工程图文件",
          },
          {
            name: "学习国标制图规范和标注方法",
            hours: 4,
            scope: "图纸幅面、比例、视图、尺寸标注、公差标注等国标",
            deliverable: "一份国标制图规范学习笔记",
          },
        ],
        related_skills: ["CAD建模"],
        defaultDuration: "4周",
        projects: ["完成5个零件的三维建模和工程图", "用SolidWorks完成一个装配体设计"],
        resources: ["SolidWorks官方教程", "《机械制图》"],
      },
      {
        phase: "原理与材料",
        goal: "强化机械原理和工程材料知识",
        tasks: [
          {
            name: "复习连杆/齿轮/凸轮机构设计",
            hours: 6,
            scope: "四杆机构、齿轮传动比、凸轮轮廓设计的原理和计算",
            deliverable: "一份机构设计复习笔记和计算示例",
          },
          {
            name: "学习常用材料性能和选型方法",
            hours: 5,
            scope: "钢/铝/塑料等常用材料的力学性能、加工性和选型原则",
            deliverable: "一份常用材料选型手册",
          },
          {
            name: "完成3个机构设计练习",
            hours: 7,
            scope: "选取3个典型机构，完成运动分析和结构设计",
            deliverable: "3个机构设计练习的图纸和说明",
          },
        ],
        related_skills: ["机械原理", "工程材料"],
        defaultDuration: "3周",
        projects: ["完成3个机构设计练习", "整理常用材料选型手册"],
        resources: ["《机械原理》", "《机械设计手册》"],
      },
      {
        phase: "仿真与工艺",
        goal: "掌握有限元分析和制造工艺基础",
        tasks: [
          {
            name: "学习ANSYS静力学分析流程",
            hours: 6,
            scope: "ANSYS网格划分、边界条件、载荷施加、结果后处理",
            deliverable: "一份ANSYS静力学分析流程笔记",
          },
          {
            name: "完成3个零件的强度仿真验证",
            hours: 7,
            scope: "选取3个零件，完成静力学仿真并评估强度",
            deliverable: "3个零件的ANSYS仿真报告",
          },
          {
            name: "学习机加工/注塑/钣金等常见工艺",
            hours: 5,
            scope: "车铣刨磨、注塑、钣金、3D打印等工艺特点和设计要求",
            deliverable: "一份常见制造工艺手册",
          },
        ],
        related_skills: ["有限元分析", "制造工艺"],
        defaultDuration: "3周",
        projects: ["用ANSYS完成3个零件强度仿真", "整理常见制造工艺手册"],
        resources: ["ANSYS官方教程", "《制造工程与技术》"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合CAD模型与工程图纸为完整设计案例",
            hours: 6,
            scope: "把前期的CAD模型、工程图纸、FEA分析报告、BOM表整合为一个完整的机械设计项目案例",
            deliverable: "一份含3D模型、2D工程图、FEA分析结果、BOM清单的设计项目交付包",
          },
          {
            name: "搭建作品集文档与GrabCAD 3D模型展示",
            hours: 3,
            scope: "在GrabCAD发布3D模型展示，整理机械设计作品集文档（含设计说明、图纸、分析报告），制作可分享的作品集入口",
            deliverable: "一个GrabCAD模型展示链接 + 一份机械设计作品集文档",
          },
          {
            name: "完成机械设计模拟面试（机械原理+GD&T+设计case）",
            hours: 5,
            scope: "复习机械原理（齿轮/连杆/轴承）高频题，练习GD&T公差标注题，准备1个设计case（如某机构优化方案）口述讲解",
            deliverable: "机械原理自评笔记 + GD&T标注练习 + 设计case分析记录",
          },
        ],
        related_skills: ["GD&T", "CAD建模", "机械原理"],
        defaultDuration: "4周",
        projects: ["设计一个小型机械装置并完成全套交付", "整理项目文档参加设计竞赛"],
        resources: ["《GD&T几何尺寸与公差》", "机械社区百Attached jixie.com"],
      },
    ],
  },
  {
    jobName: "康复训练师",
    requiredScores: {
      "解剖学基础": 4,
      "运动评估": 4,
      "康复治疗技术": 4,
      "病理学认知": 3,
      "患者沟通": 3,
      "康复文档记录": 3,
      "循证实践": 2
    },
    skillRefs: [
      { name: "解剖学基础", targetLevel: 4 },
      { name: "运动评估", targetLevel: 4 },
      { name: "康复治疗技术", targetLevel: 4 },
      { name: "病理学认知", targetLevel: 3 },
      { name: "患者沟通", targetLevel: 3 },
      { name: "康复文档记录", targetLevel: 3 },
      { name: "循证实践", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "解剖与生理基础",
        goal: "建立运动系统解剖和生理学知识框架",
        tasks: [
          {
            name: "学习骨骼肌起止点和神经支配（解剖图谱+3D模型）",
            hours: 6,
            scope: "全身主要骨骼肌的起止点、神经支配、功能，结合图谱和3D模型",
            deliverable: "一份骨骼肌起止点和神经支配笔记",
          },
          {
            name: "掌握关节运动学和生物力学基础",
            hours: 5,
            scope: "关节运动面、运动轴、运动学原理、生物力学基本概念",
            deliverable: "一份关节运动学和生物力学笔记",
          },
          {
            name: "完成一份解剖学知识图谱笔记",
            hours: 6,
            scope: "用思维导图/笔记整理运动系统解剖知识体系",
            deliverable: "一份完整的解剖学知识图谱笔记",
          },
        ],
        related_skills: ["解剖学基础"],
        defaultDuration: "4周",
        projects: ["完成一份解剖学知识图谱笔记", "用3D模型标注骨骼肌起止点"],
        resources: ["《奈特人体解剖彩色图谱》", "Complete Anatomy 3D软件"],
      },
      {
        phase: "评估技术",
        goal: "掌握康复评定的核心方法",
        tasks: [
          {
            name: "学习关节活动度测量（量角器使用规范）",
            hours: 5,
            scope: "量角器使用、各关节ROM测量方法、正常值范围、记录方式",
            deliverable: "一份关节活动度测量操作笔记",
          },
          {
            name: "掌握徒手肌力测试MMT分级标准",
            hours: 5,
            scope: "MMT 0-5级标准、测试体位、固定与抵抗原则",
            deliverable: "一份MMT分级标准和测试记录表",
          },
          {
            name: "练习平衡和协调功能评估（Berg量表等）",
            hours: 6,
            scope: "Berg平衡量表、协调评估方法、评分与解读",
            deliverable: "完成3例Berg量表评估记录",
          },
        ],
        related_skills: ["运动评估"],
        defaultDuration: "3周",
        projects: ["完成10例关节活动度测量记录", "用Berg量表完成3例平衡评估"],
        resources: ["《康复评定学》", "Berg平衡量表手册"],
      },
      {
        phase: "治疗技术",
        goal: "能独立执行基础康复治疗方案",
        tasks: [
          {
            name: "学习关节松动术Maitland手法分级",
            hours: 6,
            scope: "Maitland I-IV级手法、适应症、操作规范和注意事项",
            deliverable: "一份Maitland手法分级操作手册",
          },
          {
            name: "掌握神经促通技术（Bobath/Brunnstrom）",
            hours: 6,
            scope: "Bobath/Brunnstrom技术原理、操作方法和适应症",
            deliverable: "一份神经促通技术操作笔记",
          },
          {
            name: "练习物理因子治疗（电疗/热疗/冷疗）操作规范",
            hours: 5,
            scope: "电疗/热疗/冷疗的原理、参数、操作规范和禁忌",
            deliverable: "一份物理因子治疗操作规范笔记",
          },
        ],
        related_skills: ["康复治疗技术", "病理学认知"],
        defaultDuration: "4周",
        projects: ["整理Maitland手法分级操作手册", "为3个典型病例设计康复治疗方案"],
        resources: ["《物理治疗学》", "《Bobath理论与实务》"],
      },
      {
        phase: "临床轮转",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合患者评定与康复方案为完整病例案例",
            hours: 5,
            scope: "把前期的患者评定报告、治疗记录、康复方案、病例分析整合为一个完整的临床康复项目案例（脱敏处理）",
            deliverable: "一份含评定过程、治疗方案、进展记录、疗效分析的康复病例档案",
          },
          {
            name: "搭建临床实习档案袋作品集",
            hours: 3,
            scope: "整理临床实习档案袋，包含病例样本（脱敏）、评定报告、治疗方案、带教评价，制作可分享的作品集文档",
            deliverable: "一份完整的临床实习档案袋文档（含5个以上病例样本）",
          },
          {
            name: "完成康复训练师模拟面试（病例分析+操作演示+解剖学）",
            hours: 5,
            scope: "准备1个病例分析口述（如脑卒中康复方案），演示1项康复操作技术，复习解剖学和运动评估高频问答",
            deliverable: "病例分析记录 + 操作演示录像 + 解剖学自评笔记",
          },
        ],
        related_skills: ["患者沟通", "康复文档记录", "循证实践"],
        defaultDuration: "5周",
        projects: ["独立完成5例患者评定和治疗记录", "参与1次多学科病例讨论会"],
        resources: ["PEDro循证数据库 pedro.org.au", "中国康复医学会"],
      },
    ],
  },
  {
    jobName: "AI工程师",
    requiredScores: {
      "Python与科学计算": 4,
      "机器学习基础": 4,
      "深度学习与LLM": 4,
      "向量数据库": 3,
      "Prompt Engineering": 3,
      "MLOps基础": 3
    },
    skillRefs: [
      { name: "Python与科学计算", targetLevel: 4 },
      { name: "机器学习基础", targetLevel: 4 },
      { name: "深度学习与LLM", targetLevel: 4 },
      { name: "向量数据库", targetLevel: 3 },
      { name: "Prompt Engineering", targetLevel: 3 },
      { name: "MLOps基础", targetLevel: 3 }
    ],
    baseRoadmap: [
      {
        phase: "Python与ML基础",
        goal: "建立机器学习基础知识体系",
        tasks: [
          {
            name: "完成Python数据分析全套（Pandas/NumPy/Matplotlib）",
            hours: 7,
            scope: "Pandas数据处理、NumPy科学计算、Matplotlib可视化的完整学习",
            deliverable: "一份Python数据分析学习笔记和示例代码",
          },
          {
            name: "学习吴恩达《机器学习》课程",
            hours: 6,
            scope: "监督/无监督学习、线性回归、逻辑回归、神经网络、SVM等核心内容",
            deliverable: "完成课程作业并整理学习笔记",
          },
          {
            name: "完成3个sklearn实战项目（分类/回归/聚类）",
            hours: 8,
            scope: "用sklearn完成分类、回归、聚类三个方向的实战项目",
            deliverable: "3个sklearn实战项目代码和报告",
          },
        ],
        related_skills: ["Python与科学计算", "机器学习基础"],
        defaultDuration: "4周",
        projects: ["完成3个sklearn实战项目（分类/回归/聚类）", "用Pandas完成一个数据分析项目"],
        resources: ["吴恩达《机器学习》课程 coursera.org", "scikit-learn官方文档 scikit-learn.org"],
      },
      {
        phase: "深度学习与LLM",
        goal: "掌握深度学习和LLM应用开发",
        tasks: [
          {
            name: "学习Transformer架构原理",
            hours: 6,
            scope: "Self-Attention、Multi-Head Attention、Positional Encoding、Encoder/Decoder",
            deliverable: "一份Transformer架构原理笔记",
          },
          {
            name: "用Hugging Face微调一个分类模型",
            hours: 7,
            scope: "用Hugging Face Transformers微调预训练模型完成文本分类任务",
            deliverable: "一个微调后的分类模型和评估报告",
          },
          {
            name: "用LangChain搭建一个RAG问答系统",
            hours: 8,
            scope: "LangChain框架、文档加载、向量检索、Prompt组装、问答链",
            deliverable: "一个可运行的RAG问答系统",
          },
        ],
        related_skills: ["深度学习与LLM"],
        defaultDuration: "4周",
        projects: ["用Hugging Face微调一个分类模型", "用LangChain搭建一个RAG问答系统"],
        resources: ["Hugging Face官方文档 huggingface.co", "LangChain文档 langchain.com"],
      },
      {
        phase: "工程化部署",
        goal: "掌握向量数据库和MLOps部署能力",
        tasks: [
          {
            name: "为RAG系统集成Pinecone/Milvus/Chroma",
            hours: 7,
            scope: "向量数据库选型、Embedding、索引构建、检索调优",
            deliverable: "一个集成向量数据库的RAG系统",
          },
          {
            name: "总结20+种提示词模式并测试效果",
            hours: 6,
            scope: "Few-shot/CoT/ReAct等提示词模式的设计和效果对比",
            deliverable: "一份20+种提示词模式对比报告",
          },
          {
            name: "用FastAPI+Docker部署模型到云服务器",
            hours: 7,
            scope: "FastAPI接口开发、Docker容器化、云服务器部署",
            deliverable: "一个部署到云端的模型API服务",
          },
        ],
        related_skills: ["向量数据库", "Prompt Engineering", "MLOps基础"],
        defaultDuration: "3周",
        projects: ["为RAG系统集成向量数据库", "用FastAPI+Docker部署模型到云服务器"],
        resources: ["Milvus官方文档 milvus.io", "FastAPI官方文档 fastapi.tiangolo.com"],
      },
      {
        phase: "项目作品集",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合AI应用代码与模型训练文档为完整项目",
            hours: 6,
            scope: "把前期的AI应用代码、模型训练notebook、部署文档、技术博客整合为一个完整的AI工程项目案例",
            deliverable: "一份含代码仓库、训练notebook、部署文档、技术方案的AI项目交付包",
          },
          {
            name: "搭建GitHub+HuggingFace Space+技术博客作品集",
            hours: 4,
            scope: "在GitHub整理AI项目仓库，在HuggingFace Space部署模型demo，发布2篇AI技术博客，整理可分享的作品集入口",
            deliverable: "一个GitHub仓库链接 + 一个HuggingFace Space demo链接 + 2篇技术博客链接",
          },
          {
            name: "完成AI工程师模拟面试（ML算法+代码+系统设计+论文）",
            hours: 5,
            scope: "复习ML/DL算法高频题（如梯度下降、Transformer原理），限时完成1道代码实现题，练习1道ML系统设计题（如推荐系统），讨论1篇近期论文",
            deliverable: "算法题答案 + 代码实现 + 系统设计草图 + 论文讨论笔记",
          },
        ],
        related_skills: ["深度学习与LLM", "MLOps基础"],
        defaultDuration: "4周",
        projects: ["设计并实现一个完整AI应用", "部署到云端并撰写技术博客"],
        resources: ["GitHub代码托管 github.com", "《机器学习系统设计》"],
      },
    ],
  },
  {
    jobName: "律师/法务",
    requiredScores: {
      "法律专业知识": 4,
      "案例分析与法律检索": 4,
      "法律文书写作": 4,
      "逻辑与表达": 3,
      "英语法律术语": 3,
      "行业知识": 2
    },
    skillRefs: [
      { name: "法律专业知识", targetLevel: 4 },
      { name: "案例分析与法律检索", targetLevel: 4 },
      { name: "法律文书写作", targetLevel: 4 },
      { name: "逻辑与表达", targetLevel: 3 },
      { name: "英语法律术语", targetLevel: 3 },
      { name: "行业知识", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "法律基础夯实",
        goal: "建立法律知识体系并定位专业方向",
        tasks: [
          {
            name: "学习法理学、民法、刑法基础",
            hours: 6,
            scope: "系统学习法理学基本概念、民法总则与分则、刑法总论核心内容",
            deliverable: "三大部门法核心知识笔记",
          },
          {
            name: "选定民商/刑事/知产等专业方向",
            hours: 4,
            scope: "对比各专业方向特点与就业前景，结合个人兴趣确定主攻方向",
            deliverable: "专业方向选择说明及理由",
          },
          {
            name: "梳理专业知识图谱并做自我评估",
            hours: 5,
            scope: "构建所选方向的知识体系框架并评估自身短板",
            deliverable: "专业知识图谱文档与自我评估报告",
          },
        ],
        related_skills: ["法律专业知识"],
        defaultDuration: "4周",
        projects: ["梳理专业知识图谱并做自我评估", "选定专业方向并整理该方向核心法规清单"],
        resources: ["《法理学》", "中国裁判文书网 wenshu.court.gov.cn"],
      },
      {
        phase: "法律检索与案例分析",
        goal: "掌握实务检索和案例分析技能",
        tasks: [
          {
            name: "学习威科先行/北大法宝使用方法",
            hours: 4,
            scope: "掌握两大法律数据库的检索语法、筛选条件和高级功能",
            deliverable: "数据库使用操作手册",
          },
          {
            name: "完成30个同类案例检索并归类整理",
            hours: 6,
            scope: "针对选定专业方向检索30个相关案例并按裁判要点归类",
            deliverable: "30个案例的分类整理表",
          },
          {
            name: "撰写一份完整法律检索报告",
            hours: 5,
            scope: "围绕具体法律问题撰写规范的检索报告",
            deliverable: "完整法律检索报告文档",
          },
        ],
        related_skills: ["案例分析与法律检索"],
        defaultDuration: "3周",
        projects: ["完成30个同类案例检索并归类", "撰写一份完整法律检索报告"],
        resources: ["威科先行 wkinfo.com", "北大法宝 pkulaw.com"],
      },
      {
        phase: "文书写作训练",
        goal: "能独立撰写常用法律文书",
        tasks: [
          {
            name: "临摹10份标准合同范本并改写关键条款",
            hours: 6,
            scope: "选取10份典型合同范本进行结构分析并改写违约、管辖等关键条款",
            deliverable: "10份改写后的合同文档及对照说明",
          },
          {
            name: "撰写3份完整诉状和答辩状",
            hours: 5,
            scope: "针对3个虚构案件分别撰写诉状与答辩状",
            deliverable: "3套诉状与答辩状文书",
          },
          {
            name: "为虚构客户撰写一份法律意见书",
            hours: 6,
            scope: "围绕虚构客户的具体法律问题出具完整法律意见",
            deliverable: "一份正式法律意见书",
          },
        ],
        related_skills: ["法律文书写作", "逻辑与表达"],
        defaultDuration: "4周",
        projects: ["临摹10份合同范本并改写关键条款", "为虚构客户撰写一份法律意见书"],
        resources: ["《法律文书写作》", "合同范本库"],
      },
      {
        phase: "实习与求职",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合法律文书与案例检索为完整实务案例",
            hours: 5,
            scope: "把前期的法律文书合集、案例分析报告、检索报告、合同模板整合为一个完整的法律实务项目案例",
            deliverable: "一份含法律文书、案例分析、检索报告、合同模板的法律项目档案",
          },
          {
            name: "搭建法律文书档案袋作品集",
            hours: 3,
            scope: "整理法律文书档案袋，包含起诉状/答辩状样本、合同模板、案例分析、检索报告，制作可分享的作品集文档（脱敏处理）",
            deliverable: "一份完整的法律文书档案袋文档（含3个以上实务案例展示）",
          },
          {
            name: "完成法律模拟面试（案例分析+文书写作+模拟法庭）",
            hours: 5,
            scope: "限时完成1个案例分析（含法律适用和结论），练习1篇法律文书写作（如起诉状），准备1次模拟法庭辩论口述演练",
            deliverable: "案例分析报告 + 法律文书写作样本 + 模拟法庭辩论要点",
          },
        ],
        related_skills: ["英语法律术语", "行业知识"],
        defaultDuration: "4周",
        projects: ["准备专业面试题和模拟法庭演练", "投递20+律所/法务实习"],
        resources: ["司法部法考官网 moj.gov.cn", "智合法律新媒体 zhihedongfang.com"],
      },
    ],
  },
  {
    jobName: "医生/临床医师",
    requiredScores: {
      "医学基础知识": 4,
      "临床技能": 4,
      "科研能力": 4,
      "医患沟通": 3,
      "英语医学": 3
    },
    skillRefs: [
      { name: "医学基础知识", targetLevel: 5 },
      { name: "临床技能", targetLevel: 4 },
      { name: "科研能力", targetLevel: 4 },
      { name: "医患沟通", targetLevel: 3 },
      { name: "英语医学", targetLevel: 3 }
    ],
    baseRoadmap: [
      {
        phase: "基础夯实",
        goal: "巩固医学核心知识并选定专业方向",
        tasks: [
          {
            name: "系统复习解剖、生理、病理、药理",
            hours: 5,
            scope: "四大医学基础课核心章节：系统解剖学各系统结构、生理学各系统机制、病理学基本病理变化、药理学总论与代表药物",
            deliverable: "一份四学科知识框架笔记及重点章节思维导图",
          },
          {
            name: "完成系统的解剖学笔记和思维导图",
            hours: 6,
            scope: "按运动、消化、呼吸、循环、神经等系统整理解剖结构、毗邻关系及临床要点",
            deliverable: "一份完整解剖学笔记（含各系统思维导图）",
          },
          {
            name: "选定临床专业方向",
            hours: 3,
            scope: "对比内、外、妇、儿、影像、麻醉等方向的培养路径、就业前景与个人兴趣匹配度",
            deliverable: "一份临床专业方向选择分析报告及方向指南",
          },
        ],
        related_skills: ["医学基础知识"],
        defaultDuration: "4周",
        projects: ["完成解剖学笔记和思维导图", "选定临床专业方向并整理方向指南"],
        resources: ["《系统解剖学》", "医脉通 medlive.cn"],
      },
      {
        phase: "临床实践",
        goal: "积累临床经验和病例接触",
        tasks: [
          {
            name: "实习期间完成50+病例接诊记录",
            hours: 8,
            scope: "在临床实习中按主诉、现病史、既往史、体格检查、初步诊断、处理方案记录至少50个病例",
            deliverable: "50+份结构化病例接诊记录",
          },
          {
            name: "撰写5份完整病历",
            hours: 6,
            scope: "按住院病历规范完成主诉、现病史、查体、辅助检查、诊断、治疗计划全流程书写",
            deliverable: "5份符合规范的完整住院病历",
          },
          {
            name: "参加20次教学查房并做记录",
            hours: 5,
            scope: "跟随带教老师参与教学查房，记录查房要点、鉴别诊断思路和处置方案",
            deliverable: "20次教学查房记录与心得笔记",
          },
        ],
        related_skills: ["临床技能", "医患沟通"],
        defaultDuration: "5周",
        projects: ["完成50+病例接诊记录", "撰写5份完整病历"],
        resources: ["《诊断学》", "丁香园 dxy.com"],
      },
      {
        phase: "科研入门",
        goal: "建立科研思维和论文写作能力",
        tasks: [
          {
            name: "阅读20篇专业文献并撰写综述",
            hours: 5,
            scope: "围绕选定专业方向，从PubMed/知网检索近5年高质量文献，重点阅读方法和结论部分",
            deliverable: "一篇3000字以上的文献综述",
          },
          {
            name: "参与1项临床或基础研究课题",
            hours: 7,
            scope: "加入导师或科室在研课题，参与数据采集、统计分析和论文撰写环节",
            deliverable: "课题参与证明及个人负责部分的成果输出",
          },
          {
            name: "撰写1篇病例报告或论著",
            hours: 6,
            scope: "选择典型或罕见病例，按IMRAD结构撰写病例报告；或基于课题数据撰写论著初稿",
            deliverable: "1篇可投稿的病例报告或论著初稿",
          },
        ],
        related_skills: ["科研能力", "英语医学"],
        defaultDuration: "4周",
        projects: ["阅读20篇文献并撰写综述", "撰写1篇病例报告"],
        resources: ["PubMed文献库 pubmed.ncbi.nlm.nih.gov", "《医学统计学》"],
      },
      {
        phase: "资格认证与求职",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合临床病例与科研成果为完整医学案例",
            hours: 5,
            scope: "把前期的临床病例分析、病历记录、科研论文、操作视频整合为一个完整的临床医学项目案例（脱敏处理）",
            deliverable: "一份含病例分析、诊疗过程、科研结论、操作演示的医学项目档案",
          },
          {
            name: "搭建临床作品集文档",
            hours: 3,
            scope: "整理临床作品集文档，包含病例样本（脱敏）、病历记录、科研论文、操作视频链接，制作可分享的作品集",
            deliverable: "一份完整的临床作品集文档（含3个以上病例和1篇科研论文展示）",
          },
          {
            name: "完成临床医师模拟面试（病例分析+临床操作+医学知识）",
            hours: 5,
            scope: "准备1个病例分析口述（含鉴别诊断和治疗方案），演示1项临床操作技能，复习医学基础知识和高频考点问答",
            deliverable: "病例分析记录 + 临床操作演示录像 + 医学知识自评笔记",
          },
        ],
        related_skills: ["临床技能", "科研能力"],
        defaultDuration: "4周",
        projects: ["备考医师资格考试", "整理临床案例和科研作品集"],
        resources: ["国家医学考试网 nmec.org.cn", "《医师资格考试指导用书》"],
      },
    ],
  },
  {
    jobName: "生物医药/生物信息研发",
    requiredScores: {
      "分子生物学基础": 4,
      "生物信息学工具": 4,
      "实验设计与统计": 3,
      "文献检索与综述": 3,
      "药物开发流程": 3,
      "AI辅助药物发现": 2
    },
    skillRefs: [
      { name: "分子生物学基础", targetLevel: 4 },
      { name: "生物信息学工具", targetLevel: 4 },
      { name: "实验设计与统计", targetLevel: 3 },
      { name: "文献检索与综述", targetLevel: 3 },
      { name: "药物开发流程", targetLevel: 3 },
      { name: "AI辅助药物发现", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "生物学基础",
        goal: "建立分子生物学核心认知",
        tasks: [
          {
            name: "学习分子生物学/细胞生物学核心课程",
            hours: 5,
            scope: "分子生物学中心法则、DNA复制转录翻译机制、细胞器结构与信号转导通路",
            deliverable: "一份分子与细胞生物学核心知识笔记",
          },
          {
            name: "完成3个虚拟实验（PCR/Western Blot/克隆）",
            hours: 6,
            scope: "在虚拟实验平台操作PCR扩增、Western Blot蛋白检测、分子克隆全流程，理解每步原理",
            deliverable: "3份虚拟实验报告（含原理、步骤、结果分析）",
          },
          {
            name: "建立生物学知识框架图谱",
            hours: 5,
            scope: "梳理从核酸到蛋白质、从细胞到个体的知识层级，标注关键概念和关联",
            deliverable: "一份生物学知识框架图谱（可视化）",
          },
        ],
        related_skills: ["分子生物学基础"],
        defaultDuration: "4周",
        projects: ["完成3个虚拟实验并记录报告", "建立生物学知识框架图谱"],
        resources: ["《分子生物学》", "Addgene实验协议库 addgene.org"],
      },
      {
        phase: "数据分析技能",
        goal: "掌握生物信息学工具和数据处理",
        tasks: [
          {
            name: "学习Python/R基础语法",
            hours: 5,
            scope: "Python数据类型、控制流、函数与pandas/numpy；R向量、数据框、ggplot2绘图基础",
            deliverable: "一份Python/R语法速查表及10个练习脚本",
          },
          {
            name: "用Bioconductor处理一份RNA-seq数据做差异表达分析",
            hours: 7,
            scope: "使用DESeq2/edgeR完成数据导入、归一化、差异基因筛选和富集分析全流程",
            deliverable: "一份RNA-seq差异表达分析报告（含火山图和热图）",
          },
          {
            name: "完成一份基因组数据可视化报告",
            hours: 6,
            scope: "用ggplot2/ComplexHeatmap对基因组数据做多维可视化，包括分布、相关性、聚类等",
            deliverable: "一份基因组数据可视化报告（含5种以上图表）",
          },
        ],
        related_skills: ["生物信息学工具", "实验设计与统计"],
        defaultDuration: "4周",
        projects: ["用Bioconductor处理RNA-seq数据做差异表达分析", "完成基因组数据可视化报告"],
        resources: ["Bioconductor bioconductor.org", "Biostars问答社区 biostars.org"],
      },
      {
        phase: "研发流程与文献",
        goal: "了解真实研发场景和前沿进展",
        tasks: [
          {
            name: "用Zotero管理100篇文献并分类",
            hours: 5,
            scope: "Zotero文献导入、标签分类、笔记摘录和引用插件使用，按主题建立文献库结构",
            deliverable: "一个含100篇文献并按主题分类的Zotero库",
          },
          {
            name: "梳理1款上市药物的完整研发历程",
            hours: 6,
            scope: "从靶点发现、临床前研究、临床试验I-III期到获批上市的全流程，梳理关键节点和数据",
            deliverable: "一份上市药物研发历程梳理报告",
          },
          {
            name: "整理IND/NDA申报材料清单",
            hours: 5,
            scope: "按CDE/FDA要求整理IND（临床研究申请）和NDA（新药上市申请）所需模块和材料清单",
            deliverable: "一份IND/NDA申报材料清单及模块说明",
          },
        ],
        related_skills: ["文献检索与综述", "药物开发流程"],
        defaultDuration: "3周",
        projects: ["梳理1款上市药物完整研发历程", "整理IND/NDA申报材料清单"],
        resources: ["Zotero文献管理 zotero.org", "FDA药品数据库 fda.gov"],
      },
      {
        phase: "行业实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合生信pipeline与实验报告为完整研发案例",
            hours: 6,
            scope: "把前期的生信分析pipeline、实验报告、文献综述、蛋白结构预测结果整合为一个完整的生物医药研发项目案例",
            deliverable: "一份含分析代码、实验数据、文献综述、结构预测结果的研发项目档案",
          },
          {
            name: "搭建GitHub+ResearchGate科研作品集",
            hours: 3,
            scope: "在GitHub整理生信分析代码仓库，在ResearchGate完善个人主页展示论文和项目，整理可分享的科研作品集入口",
            deliverable: "一个GitHub仓库链接 + 一个ResearchGate主页链接",
          },
          {
            name: "完成生信研发模拟面试（分析题+实验设计+文献讨论）",
            hours: 5,
            scope: "限时完成1道生信分析题（如序列比对/差异表达分析），设计1个实验方案（含对照和统计），讨论1篇近期领域论文",
            deliverable: "生信分析题答案 + 实验设计方案 + 文献讨论笔记",
          },
        ],
        related_skills: ["AI辅助药物发现", "生物信息学工具"],
        defaultDuration: "4周",
        projects: ["参与1个开源生物信息项目", "用AlphaFold预测1个蛋白结构并分析"],
        resources: ["AlphaFold服务器 alphafold.com", "GitHub开源生物信息项目"],
      },
    ],
  },
  {
    jobName: "咨询顾问",
    requiredScores: {
      "结构化思维": 4,
      "商业分析": 4,
      "PPT与表达": 4,
      "数据建模": 3,
      "英语商务": 3
    },
    skillRefs: [
      { name: "结构化思维", targetLevel: 4 },
      { name: "商业分析", targetLevel: 4 },
      { name: "PPT与表达", targetLevel: 4 },
      { name: "数据建模", targetLevel: 3 },
      { name: "英语商务", targetLevel: 3 }
    ],
    baseRoadmap: [
      {
        phase: "结构化思维",
        goal: "建立咨询思维方法论",
        tasks: [
          {
            name: "阅读《金字塔原理》并整理框架",
            hours: 4,
            scope: "MECE原则、SCQA结构、自上而下表达与自下而上思考方法",
            deliverable: "一份金字塔原理核心框架笔记",
          },
          {
            name: "每天做1道case练习",
            hours: 6,
            scope: "使用Case in Point等材料，按market sizing、profitability、M&A等类型练习",
            deliverable: "积累10+道case解题记录与思路笔记",
          },
          {
            name: "整理5个常用分析框架",
            hours: 4,
            scope: "波特五力、SWOT、4P、价值链、BCG矩阵等框架的适用场景和使用方法",
            deliverable: "一份5个分析框架的手册（含使用场景和示例）",
          },
        ],
        related_skills: ["结构化思维"],
        defaultDuration: "3周",
        projects: ["整理5个常用分析框架手册", "每天做1道case练习积累10+案例"],
        resources: ["《金字塔原理》", "Case in Point案例书"],
      },
      {
        phase: "商业分析",
        goal: "建立商业sense和行业研究能力",
        tasks: [
          {
            name: "阅读10份行业研究报告",
            hours: 5,
            scope: "选取咨询公司/券商发布的行业研报，重点学习分析逻辑、数据来源和结论推导",
            deliverable: "10份研报阅读笔记及要点摘录",
          },
          {
            name: "拆解3家公司的商业模式并画布化",
            hours: 6,
            scope: "使用商业模式画布拆解价值主张、客户细分、收入来源、核心资源等9要素",
            deliverable: "3张商业模式画布及拆解分析",
          },
          {
            name: "撰写1份完整行业研究报告",
            hours: 7,
            scope: "选定一个行业，完成市场规模、竞争格局、趋势分析和投资建议全流程撰写",
            deliverable: "一份完整行业研究报告（含数据图表）",
          },
        ],
        related_skills: ["商业分析"],
        defaultDuration: "4周",
        projects: ["拆解3家公司商业模式并画布化", "撰写1份完整行业研究报告"],
        resources: ["36氪研究报告 36kr.com", "艾瑞咨询 iresearch.cn"],
      },
      {
        phase: "PPT与数据建模",
        goal: "掌握咨询级PPT和数据建模能力",
        tasks: [
          {
            name: "临摹20页顶级咨询公司PPT并整理模板库",
            hours: 6,
            scope: "临摹麦肯锡/BCG/Bain的图表页、封面、目录页，学习排版、配色和数据可视化规范",
            deliverable: "20页临摹稿及1套PPT模板库",
          },
          {
            name: "搭建1个市场规模测算（TAM/SAM/SOM）模型",
            hours: 6,
            scope: "自上而下与自下而上测算方法，搭建Excel含假设、计算链和敏感性分析",
            deliverable: "一个可调整参数的TAM/SAM/SOM市场规模Excel模型",
          },
          {
            name: "为1个case制作完整汇报PPT",
            hours: 7,
            scope: "按咨询项目交付标准制作封面、执行摘要、分析页、建议页和附录",
            deliverable: "一份15页以上的case汇报PPT",
          },
        ],
        related_skills: ["PPT与表达", "数据建模"],
        defaultDuration: "4周",
        projects: ["搭建一个TAM/SAM/SOM市场规模模型", "为1个case制作完整汇报PPT"],
        resources: ["Stratechery商业分析博客", "《麦肯锡方法》"],
      },
      {
        phase: "求职与实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合咨询项目产出物为case portfolio",
            hours: 5,
            scope: "将前阶段产出的case分析、PPT、行业研究报告、TAM/SAM/SOM数据模型整理为完整咨询项目案例集，按MECE结构组织",
            deliverable: "一份包含3-5个case的咨询作品集（含PPT、报告、模型）",
          },
          {
            name: "搭建LinkedIn与个人主页作品集",
            hours: 4,
            scope: "完善LinkedIn档案（项目经历、技能endorsement），并用Notion/语雀搭建个人主页展示case作品集和研究报告",
            deliverable: "LinkedIn公开档案 + 个人主页链接（含3个代表作品）",
          },
          {
            name: "模拟咨询面试（case interview + 框架题 + 小组讨论）",
            hours: 6,
            scope: "完成3道case interview（市场规模/盈利下降/进入新市场）+ 5道框架题（3C、4P、波特五力）+ 1次小组讨论模拟",
            deliverable: "case录音/文字稿 + 框架题答案 + 自评与改进清单",
          },
        ],
        related_skills: ["英语商务", "结构化思维"],
        defaultDuration: "4周",
        projects: ["完成20道case练习并整理解题框架", "模拟咨询面试和小组讨论"],
        resources: ["PrepLounge面试社区 preplounge.com", "麦肯锡官网报告 mckinsey.com"],
      },
    ],
  },
  {
    jobName: "芯片/半导体工程师",
    requiredScores: {
      "数字/模拟电路": 4,
      "Verilog/SystemVerilog": 4,
      "EDA工具": 3,
      "计算机体系结构": 3,
      "先进制程知识": 2
    },
    skillRefs: [
      { name: "数字/模拟电路", targetLevel: 4 },
      { name: "Verilog/SystemVerilog", targetLevel: 4 },
      { name: "EDA工具", targetLevel: 3 },
      { name: "计算机体系结构", targetLevel: 3 },
      { name: "先进制程知识", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "电路基础",
        goal: "建立数模电核心认知",
        tasks: [
          {
            name: "学习CMOS模拟电路原理",
            hours: 5,
            scope: "MOS管工作原理、CMOS反相器、差分对、电流镜等基础电路结构与特性分析",
            deliverable: "一份CMOS模拟电路核心知识笔记",
          },
          {
            name: "用LTspice做5个电路仿真",
            hours: 6,
            scope: "用LTspice仿真反相器、差分放大器、共源放大器、电流镜和带隙基准等电路",
            deliverable: "5个电路仿真工程及仿真报告（含波形图）",
          },
          {
            name: "学习数字逻辑设计",
            hours: 5,
            scope: "组合逻辑、时序逻辑、状态机、触发器等数字电路基础与设计方法",
            deliverable: "一份数字逻辑设计知识笔记及练习题",
          },
        ],
        related_skills: ["数字/模拟电路"],
        defaultDuration: "4周",
        projects: ["用LTspice完成5个电路仿真", "设计一个基础数字逻辑电路"],
        resources: ["《CMOS模拟电路设计》", "LTspice官方软件"],
      },
      {
        phase: "HDL与EDA工具",
        goal: "掌握硬件描述语言和工具链",
        tasks: [
          {
            name: "学习Verilog/SystemVerilog",
            hours: 5,
            scope: "模块化设计、always块、阻塞/非阻塞赋值、testbench编写和仿真验证方法",
            deliverable: "一份Verilog/SystemVerilog语法笔记及练习工程",
          },
          {
            name: "用Verilog实现一个RISC-V小型处理器核",
            hours: 8,
            scope: "实现RV32I基础指令集的取指、译码、执行、访存、写回五级流水线或单周期结构",
            deliverable: "一个可综合仿真的RISC-V处理器核工程",
          },
          {
            name: "学习综合与时序分析",
            hours: 6,
            scope: "逻辑综合流程、时序约束（SDC）、setup/hold检查和静态时序分析方法",
            deliverable: "一份综合与时序分析操作笔记及约束文件示例",
          },
        ],
        related_skills: ["Verilog/SystemVerilog", "EDA工具"],
        defaultDuration: "4周",
        projects: ["用Verilog实现RISC-V小型处理器核", "完成一次综合与时序分析"],
        resources: ["《Verilog HDL高级数字设计》", "RISC-V官方文档 riscv.org"],
      },
      {
        phase: "体系结构与项目",
        goal: "理解体系结构并完成设计项目",
        tasks: [
          {
            name: "阅读《计算机体系结构：量化研究方法》核心章节",
            hours: 5,
            scope: "指令集并行、缓存层次、分支预测、流水线等核心章节的原理与量化分析方法",
            deliverable: "一份核心章节读书笔记及要点总结",
          },
          {
            name: "用Cadence Virtuoso完成1个运放版图设计",
            hours: 7,
            scope: "原理图、版图绘制、DRC/LVS验证和后仿真的完整模拟版图设计流程",
            deliverable: "一个通过DRC/LVS的运放版图及后仿真报告",
          },
          {
            name: "用开源OpenLane走通1个RTL-to-GDS流程",
            hours: 7,
            scope: "使用OpenLane完成综合、布局布线、时序优化到GDS输出的数字后端全流程",
            deliverable: "一个走通RTL-to-GDS流程的OpenLane工程及GDS文件",
          },
        ],
        related_skills: ["计算机体系结构", "EDA工具"],
        defaultDuration: "3周",
        projects: ["用Cadence Virtuoso完成1个运放版图设计", "用OpenLane走通RTL-to-GDS流程"],
        resources: ["《计算机体系结构：量化研究方法》", "OpenLane开源工具链 github.com/The-OpenROAD-Project"],
      },
      {
        phase: "项目实战与求职",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合芯片设计项目产出物为技术作品集",
            hours: 6,
            scope: "将前阶段产出的RTL代码、仿真波形、综合报告、芯片架构文档、版图设计整理为完整的芯片设计项目案例",
            deliverable: "一份芯片设计项目作品集（含RTL源码、仿真截图、综合报告、架构文档）",
          },
          {
            name: "搭建GitHub与EETOP技术作品集",
            hours: 4,
            scope: "在GitHub上传RTL项目代码（含README和仿真说明），在EETOP论坛发布1-2篇技术帖分享设计经验",
            deliverable: "GitHub仓库链接 + EETOP技术帖链接（含项目说明与讨论）",
          },
          {
            name: "模拟芯片面试（Verilog手写 + 电路分析 + 体系结构 + 项目讲解）",
            hours: 7,
            scope: "完成3道Verilog手写题（状态机/FIFO/流水线）+ 2道电路分析题 + 2道体系结构题 + 1次项目讲解模拟",
            deliverable: "Verilog手写代码 + 电路分析答案 + 项目讲解录音 + 自评改进清单",
          },
        ],
        related_skills: ["先进制程知识", "Verilog/SystemVerilog"],
        defaultDuration: "4周",
        projects: ["用开源EDA做完整流片模拟", "准备芯片公司面试作品集"],
        resources: ["OpenROAD开源项目", "EETOP芯片社区 eetop.cn"],
      },
    ],
  },
  {
    jobName: "网络安全工程师",
    requiredScores: {
      "网络协议与架构": 4,
      "渗透测试": 4,
      "安全开发与代码审计": 3,
      "密码学基础": 3,
      "安全合规": 3,
      "逆向工程": 2
    },
    skillRefs: [
      { name: "网络协议与架构", targetLevel: 4 },
      { name: "渗透测试", targetLevel: 4 },
      { name: "安全开发与代码审计", targetLevel: 3 },
      { name: "密码学基础", targetLevel: 3 },
      { name: "安全合规", targetLevel: 3 },
      { name: "逆向工程", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "网络与系统基础",
        goal: "建立网络攻防基础知识体系",
        tasks: [
          {
            name: "学习TCP/IP协议栈和常见网络协议",
            hours: 5,
            scope: "OSI七层与TCP/IP四层模型、TCP/UDP、HTTP/HTTPS、DNS、ARP等协议原理与数据包结构",
            deliverable: "一份网络协议栈知识笔记及协议对照表",
          },
          {
            name: "配置Linux服务器和网络设备",
            hours: 6,
            scope: "Linux系统安装、用户权限、防火墙iptables、网络配置和服务部署",
            deliverable: "一台配置完成并加固的Linux服务器及配置文档",
          },
          {
            name: "用Wireshark抓取并分析20种协议数据包",
            hours: 6,
            scope: "对HTTP、DNS、TCP、TLS、DHCP等20种协议抓包并分析字段、握手和异常",
            deliverable: "20份协议抓包分析报告（含截图与字段说明）",
          },
        ],
        related_skills: ["网络协议与架构"],
        defaultDuration: "4周",
        projects: ["用Wireshark抓取并分析20种协议数据包", "配置一台Linux服务器并加固"],
        resources: ["《TCP/IP详解》", "Wireshark官方文档 wireshark.org"],
      },
      {
        phase: "渗透测试",
        goal: "掌握攻防技能和渗透测试流程",
        tasks: [
          {
            name: "学习OWASP Top 10漏洞原理",
            hours: 5,
            scope: "SQL注入、XSS、CSRF、SSRF、反序列化等10类漏洞的成因、利用和防御方法",
            deliverable: "一份OWASP Top 10漏洞原理与防御笔记",
          },
          {
            name: "在Hack The Box/VulnHub完成10个靶机渗透",
            hours: 8,
            scope: "信息收集、漏洞利用、权限提升、横向移动的完整渗透流程，由易到难完成10个靶机",
            deliverable: "10个靶机的渗透writeup及技巧整理",
          },
          {
            name: "学习Burp Suite和Metasploit使用",
            hours: 6,
            scope: "Burp Suite抓包/重放/ Intruder模块使用，Metasploit漏洞利用和payload生成",
            deliverable: "一份Burp Suite与Metasploit操作手册及练习记录",
          },
        ],
        related_skills: ["渗透测试", "安全开发与代码审计"],
        defaultDuration: "4周",
        projects: ["在Hack The Box完成10个靶机渗透", "用Burp Suite对一个Web应用做安全测试"],
        resources: ["Hack The Box hackthebox.com", "OWASP官方指南 owasp.org"],
      },
      {
        phase: "密码学与合规",
        goal: "掌握密码学基础和合规框架",
        tasks: [
          {
            name: "学习对称/非对称加密、哈希、PKI体系",
            hours: 5,
            scope: "AES/RSA/ECC算法原理、SHA系列哈希、数字证书和PKI证书链验证机制",
            deliverable: "一份密码学基础笔记及算法对比表",
          },
          {
            name: "为1家模拟企业做等保2.0测评差距分析",
            hours: 7,
            scope: "按等保2.0要求从物理、网络、主机、应用、数据等维度做合规差距分析",
            deliverable: "一份等保2.0测评差距分析报告及整改建议",
          },
          {
            name: "整理ISO 27001控制项落地清单",
            hours: 5,
            scope: "梳理ISO 27001附录A控制项，按组织、人员、物理、技术等类别整理落地措施",
            deliverable: "一份ISO 27001控制项落地清单",
          },
        ],
        related_skills: ["密码学基础", "安全合规"],
        defaultDuration: "3周",
        projects: ["为1家模拟企业做等保2.0差距分析", "整理ISO 27001控制项落地清单"],
        resources: ["《密码学原理与实践》", "ISO 27001标准文档"],
      },
      {
        phase: "安全项目与求职",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合安全项目产出物为渗透测试案例集",
            hours: 6,
            scope: "将前阶段产出的渗透测试报告、漏洞清单、CTF writeup、代码审计报告整理为完整安全项目案例集",
            deliverable: "一份安全项目作品集（含渗透报告、漏洞清单、CTF writeup、审计报告）",
          },
          {
            name: "搭建GitHub + 安全博客 + CTFtime作品集",
            hours: 5,
            scope: "在GitHub上传安全工具/脚本代码，搭建个人安全博客发布技术文章，完善CTFtime战队主页记录战绩",
            deliverable: "GitHub仓库 + 安全博客链接 + CTFtime战队主页（含3篇以上writeup）",
          },
          {
            name: "模拟安全面试（渗透场景 + 代码审计 + 密码学 + CTF题）",
            hours: 7,
            scope: "完成2道渗透测试场景题（内网/Web）+ 2道代码审计题 + 2道密码学题 + 1道CTF实战题，限时作答",
            deliverable: "渗透测试payload + 审计报告 + 密码学解答 + CTF解题过程 + 自评清单",
          },
        ],
        related_skills: ["逆向工程", "渗透测试"],
        defaultDuration: "4周",
        projects: ["审计1个开源项目并输出漏洞清单", "参加CTF竞赛并整理writeup"],
        resources: ["CTFtime赛事平台 ctftime.org", "Ghidra逆向工具"],
      },
    ],
  },
  {
    jobName: "游戏开发/设计师",
    requiredScores: {
      "游戏引擎": 4,
      "游戏设计原理": 4,
      "Gameplay编程": 3,
      "美术审美": 3,
      "网络同步": 2
    },
    skillRefs: [
      { name: "游戏引擎", targetLevel: 4 },
      { name: "游戏设计原理", targetLevel: 4 },
      { name: "Gameplay编程", targetLevel: 3 },
      { name: "美术审美", targetLevel: 3 },
      { name: "网络同步", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "引擎入门",
        goal: "熟悉Unity或Unreal引擎基础",
        tasks: [
          {
            name: "完成引擎官方基础教程",
            hours: 5,
            scope: "Unity或Unreal官方入门教程，覆盖界面、脚本、组件、输入和基础渲染",
            deliverable: "完成官方基础教程并产出1个练习demo",
          },
          {
            name: "做3个微游戏（2D/3D/物理）",
            hours: 7,
            scope: "分别实现2D平台跳跃、3D第一人称移动、物理碰撞小游戏，掌握不同类型开发要点",
            deliverable: "3个可运行微游戏工程及玩法说明",
          },
          {
            name: "学习资产管线和场景管理",
            hours: 5,
            scope: "模型、材质、动画导入流程，Prefab/Blueprint复用和场景组织管理",
            deliverable: "一份资产管线流程文档及场景管理实践",
          },
        ],
        related_skills: ["游戏引擎"],
        defaultDuration: "4周",
        projects: ["做3个微游戏（2D/3D/物理）", "整理一份资产管线流程文档"],
        resources: ["Unity官方教程 unity.com/learn", "Unreal Engine官方文档 unrealengine.com"],
      },
      {
        phase: "游戏设计",
        goal: "理解游戏设计方法论和原理",
        tasks: [
          {
            name: "阅读《游戏设计艺术》",
            hours: 4,
            scope: "MDA框架、玩家心理、游戏元素四元组、平衡性设计等核心设计原理",
            deliverable: "一份《游戏设计艺术》读书笔记及要点总结",
          },
          {
            name: "拆解5款游戏的核心循环并输出分析报告",
            hours: 6,
            scope: "选取5款不同类型游戏，分析核心玩法循环、反馈系统和心流设计",
            deliverable: "5份游戏核心循环拆解分析报告",
          },
          {
            name: "为1个原创游戏玩法输出完整设计文档",
            hours: 7,
            scope: "包含玩法概述、核心机制、关卡设计、美术风格、商业模式的设计文档（GDD）",
            deliverable: "一份完整的游戏设计文档（GDD）",
          },
        ],
        related_skills: ["游戏设计原理"],
        defaultDuration: "4周",
        projects: ["拆解5款游戏核心循环并输出报告", "为1个原创玩法输出完整设计文档"],
        resources: ["《游戏设计艺术》", "GDC演讲视频 gdconf.com"],
      },
      {
        phase: "Gameplay与美术",
        goal: "掌握核心编程和美术基础",
        tasks: [
          {
            name: "实现一个带AI寻路和状态机的敌人系统",
            hours: 7,
            scope: "使用A*或NavMesh寻路，结合有限状态机实现巡逻、追击、攻击、撤退等行为",
            deliverable: "一个可演示的敌人AI系统工程",
          },
          {
            name: "做一套完整的角色控制和技能系统",
            hours: 7,
            scope: "角色移动、跳跃、动画状态机、技能释放、冷却和效果系统的完整实现",
            deliverable: "一套可操作的角色控制与技能系统demo",
          },
          {
            name: "为1个游戏原型设计UI视觉风格",
            hours: 5,
            scope: "主界面、HUD、菜单、按钮等UI元素的视觉风格定义和制作",
            deliverable: "一套游戏原型UI视觉风格稿及切图资源",
          },
        ],
        related_skills: ["Gameplay编程", "美术审美"],
        defaultDuration: "3周",
        projects: ["实现带AI寻路和状态机的敌人系统", "做一套完整的角色控制和技能系统"],
        resources: ["《游戏编程模式》", "Unity Asset Store资源商店"],
      },
      {
        phase: "完整项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合游戏项目产出物为可玩demo作品集",
            hours: 7,
            scope: "将前阶段产出的游戏项目代码、设计文档、可玩demo、美术资产整合为完整游戏项目案例，确保demo可运行",
            deliverable: "一份游戏项目作品集（含可玩demo、GDD设计文档、核心代码、美术资产清单）",
          },
          {
            name: "搭建itch.io + GitHub + 个人作品集页",
            hours: 5,
            scope: "将游戏demo发布到itch.io，在GitHub上传项目源码，搭建个人作品集页面展示游戏截图、玩法视频和设计思路",
            deliverable: "itch.io游戏页面 + GitHub仓库 + 个人作品集链接（含玩法视频）",
          },
          {
            name: "模拟游戏面试（编程题 + 设计case + 引擎原理 + 项目讲解）",
            hours: 6,
            scope: "完成2道编程题（数据结构/算法）+ 1道游戏设计case（关卡/系统设计）+ 2道引擎原理题 + 1次项目讲解模拟",
            deliverable: "编程题代码 + 设计case方案 + 引擎原理解答 + 项目讲解录音 + 自评清单",
          },
        ],
        related_skills: ["网络同步", "游戏引擎", "游戏设计原理"],
        defaultDuration: "5周",
        projects: ["从0开发1个完整游戏并上架itch.io", "准备游戏公司面试作品集"],
        resources: ["itch.io发布平台", "Steamworks开发者平台"],
      },
    ],
  },
  {
    jobName: "建筑/土木工程师",
    requiredScores: {
      "结构力学与设计": 4,
      "BIM与数字化": 4,
      "工程经济与管理": 3,
      "CAD制图": 3,
      "绿色建筑设计": 2
    },
    skillRefs: [
      { name: "结构力学与设计", targetLevel: 4 },
      { name: "BIM与数字化", targetLevel: 4 },
      { name: "工程经济与管理", targetLevel: 3 },
      { name: "CAD制图", targetLevel: 3 },
      { name: "绿色建筑设计", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "力学与材料",
        goal: "建立结构分析和设计能力",
        tasks: [
          {
            name: "复习结构力学核心知识",
            hours: 5,
            scope: "静定/超静定结构内力分析、影响线、位移计算和稳定性分析等结构力学核心内容",
            deliverable: "一份结构力学核心知识复习笔记",
          },
          {
            name: "学习混凝土/钢结构设计规范",
            hours: 5,
            scope: "GB 50010混凝土和GB 50017钢结构设计规范的承载力、构造要求和计算方法",
            deliverable: "一份混凝土/钢结构规范要点整理笔记",
          },
          {
            name: "做5道结构计算题",
            hours: 6,
            scope: "覆盖受弯构件、压弯构件、连接计算等类型的典型结构计算题",
            deliverable: "5道结构计算题的完整解答过程",
          },
        ],
        related_skills: ["结构力学与设计"],
        defaultDuration: "4周",
        projects: ["完成5道结构计算题", "整理混凝土/钢结构设计规范要点"],
        resources: ["《结构力学》", "《混凝土结构设计规范》GB 50010"],
      },
      {
        phase: "BIM与数字化",
        goal: "掌握数字化设计工具",
        tasks: [
          {
            name: "学习Revit建模基础",
            hours: 5,
            scope: "Revit界面、族库、轴网标高、墙体门窗楼板建模和基本参数化设计",
            deliverable: "一份Revit建模基础操作笔记及练习模型",
          },
          {
            name: "学习Navisworks碰撞检测",
            hours: 5,
            scope: "Navisworks模型整合、漫游、碰撞检测和施工模拟功能使用",
            deliverable: "一份Navisworks碰撞检测操作笔记及练习报告",
          },
          {
            name: "用Revit完成1栋3层建筑的完整BIM模型",
            hours: 8,
            scope: "建筑、结构、机电全专业建模，含图纸导出和工程量统计",
            deliverable: "一个3层建筑的完整Revit BIM模型及图纸",
          },
        ],
        related_skills: ["BIM与数字化", "CAD制图"],
        defaultDuration: "4周",
        projects: ["用Revit完成1栋3层建筑完整BIM模型", "用Navisworks做碰撞检测"],
        resources: ["Revit官方教程", "中国BIM培训网 bimcn.org"],
      },
      {
        phase: "工程经济与管理",
        goal: "掌握造价和项目管理基础",
        tasks: [
          {
            name: "学习工程造价构成和清单编制",
            hours: 5,
            scope: "直接费、间接费、利润、税金构成，工程量清单计价规范（GB 50500）编制方法",
            deliverable: "一份工程造价构成与清单编制笔记",
          },
          {
            name: "用Project编制1个工程施工进度计划",
            hours: 6,
            scope: "WBS分解、任务依赖、关键路径、甘特图编制和资源分配",
            deliverable: "一个用MS Project编制的施工进度计划文件",
          },
          {
            name: "为1个小型工程编制造价预算",
            hours: 7,
            scope: "基于图纸算量和清单计价，完成完整造价预算书编制",
            deliverable: "一份小型工程完整造价预算书",
          },
        ],
        related_skills: ["工程经济与管理"],
        defaultDuration: "3周",
        projects: ["用Project编制1个工程施工进度计划", "为1个小型工程编制造价预算"],
        resources: ["MS Project官方文档", "《工程造价计价与控制》"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合建筑工程项目产出物为作品集",
            hours: 6,
            scope: "将前阶段产出的施工图、结构计算书、BIM模型、工程量清单整理为完整建筑工程项目案例",
            deliverable: "一份建筑工程作品集（含施工图、计算书、BIM模型截图、工程量清单）",
          },
          {
            name: "搭建作品集文档与Autodesk Gallery展示",
            hours: 4,
            scope: "用PDF/InDesign编排作品集文档（含项目背景、设计说明、图纸、模型展示），将BIM模型上传Autodesk Gallery公开展示",
            deliverable: "一份PDF作品集 + Autodesk Gallery公开模型链接",
          },
          {
            name: "模拟建筑面试（结构计算 + 规范问答 + 设计case）",
            hours: 5,
            scope: "完成2道结构计算题（梁柱/基础）+ 5道规范问答（抗震/荷载/混凝土规范）+ 1道设计case（方案优化）",
            deliverable: "结构计算过程 + 规范问答答案 + 设计case方案 + 自评改进清单",
          },
        ],
        related_skills: ["绿色建筑设计", "CAD制图"],
        defaultDuration: "4周",
        projects: ["用AutoCAD绘制1套小型建筑施工图", "整理作品集并准备建造师考试"],
        resources: ["AutoCAD官方文档", "一级建造师考试资料"],
      },
    ],
  },
  {
    jobName: "新能源/碳中和工程师",
    requiredScores: {
      "能源系统原理": 4,
      "电力电子与逆变器": 4,
      "碳管理与ESG": 3,
      "电池与储能技术": 3,
      "氢能与燃料电池": 2
    },
    skillRefs: [
      { name: "能源系统原理", targetLevel: 4 },
      { name: "电力电子与逆变器", targetLevel: 4 },
      { name: "碳管理与ESG", targetLevel: 3 },
      { name: "电池与储能技术", targetLevel: 3 },
      { name: "氢能与燃料电池", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "能源基础",
        goal: "建立能源系统认知框架",
        tasks: [
          {
            name: "学习电力系统和热力学基础",
            hours: 6,
            scope: "系统学习电力系统组成、稳态分析与热力学基本定律",
            deliverable: "电力系统与热力学基础笔记",
          },
          {
            name: "学习光伏/风电发电原理",
            hours: 5,
            scope: "掌握光伏电池原理、风电机组结构与发电过程",
            deliverable: "光伏与风电原理对比文档",
          },
          {
            name: "学习电化学基础",
            hours: 5,
            scope: "学习电极反应、电解池与电池电化学原理",
            deliverable: "电化学核心概念笔记",
          },
        ],
        related_skills: ["能源系统原理"],
        defaultDuration: "4周",
        projects: ["整理光伏/风电发电原理知识图谱", "完成电化学基础学习笔记"],
        resources: ["《电力系统分析》", "北极星电力网 bjx.com.cn"],
      },
      {
        phase: "电力电子与碳管理",
        goal: "掌握核心技术和碳管理方法",
        tasks: [
          {
            name: "学习DC/DC、DC/AC变换器拓扑",
            hours: 6,
            scope: "学习常见DC/DC与DC/AC变换器拓扑结构与工作原理",
            deliverable: "变换器拓扑对比分析文档",
          },
          {
            name: "学习GHG Protocol碳核算方法学",
            hours: 5,
            scope: "掌握GHG Protocol范围1/2/3碳排放核算方法",
            deliverable: "碳核算方法学学习笔记",
          },
          {
            name: "用仿真软件设计1个单相逆变器",
            hours: 7,
            scope: "使用仿真软件完成单相逆变器电路设计与波形验证",
            deliverable: "单相逆变器仿真模型与设计报告",
          },
        ],
        related_skills: ["电力电子与逆变器", "碳管理与ESG"],
        defaultDuration: "4周",
        projects: ["用仿真软件设计1个单相逆变器", "用GHG Protocol完成1个碳核算练习"],
        resources: ["GHG Protocol官方指南 ghgprotocol.org", "Simulink仿真软件"],
      },
      {
        phase: "储能与氢能",
        goal: "掌握储能技术和前沿方向",
        tasks: [
          {
            name: "学习锂电池体系原理和BMS架构",
            hours: 6,
            scope: "学习锂离子电池工作原理、材料体系与电池管理系统架构",
            deliverable: "锂电池体系与BMS架构学习笔记",
          },
          {
            name: "为1个储能场景做电池选型和容量配置",
            hours: 7,
            scope: "针对指定储能场景完成电池选型、串并联设计与容量计算",
            deliverable: "储能场景电池选型与容量配置方案",
          },
          {
            name: "调研1个氢能示范项目并输出报告",
            hours: 5,
            scope: "调研国内外典型氢能示范项目并分析技术路线与运营模式",
            deliverable: "氢能示范项目调研报告",
          },
        ],
        related_skills: ["电池与储能技术", "氢能与燃料电池"],
        defaultDuration: "3周",
        projects: ["为1个储能场景做电池选型和容量配置", "调研1个氢能示范项目并输出报告"],
        resources: ["《锂电池基础与应用》", "中国氢能联盟 h2cn.org"],
      },
      {
        phase: "行业项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合新能源项目产出物为案例集",
            hours: 6,
            scope: "将前阶段产出的碳盘查报告、能源系统方案、ESG报告、电池模型整理为完整新能源项目案例",
            deliverable: "一份新能源项目作品集（含碳盘查报告、系统方案、ESG报告、电池模型）",
          },
          {
            name: "搭建碳管理平台案例与LinkedIn作品集",
            hours: 4,
            scope: "在碳管理平台（如碳阻迹）上传案例数据展示成果，完善LinkedIn档案突出新能源项目经历",
            deliverable: "碳管理平台案例链接 + LinkedIn公开档案（含项目经历）",
          },
          {
            name: "模拟新能源面试（碳核算 + 能源系统case + 政策法规）",
            hours: 5,
            scope: "完成2道碳核算题（Scope1/2/3排放计算）+ 1道能源系统设计case + 3道政策法规问答（双碳目标/绿电交易/CCER）",
            deliverable: "碳核算过程 + 能源系统方案 + 政策法规答案 + 自评改进清单",
          },
        ],
        related_skills: ["碳管理与ESG", "能源系统原理"],
        defaultDuration: "4周",
        projects: ["为1家模拟企业完成全年碳盘查报告", "准备行业面试作品集"],
        resources: ["碳阻迹碳管理平台", "东方财富网新能源板块"],
      },
    ],
  },
  {
    jobName: "环境科学/环保工程师",
    requiredScores: {
      "环境科学与工程": 4,
      "环境监测与数据分析": 4,
      "环评与法规": 3,
      "GIS与遥感": 3,
      "碳核算与气候变化": 2
    },
    skillRefs: [
      { name: "环境科学与工程", targetLevel: 4 },
      { name: "环境监测与数据分析", targetLevel: 4 },
      { name: "环评与法规", targetLevel: 3 },
      { name: "GIS与遥感", targetLevel: 3 },
      { name: "碳核算与气候变化", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "环境基础",
        goal: "建立环境科学知识框架",
        tasks: [
          {
            name: "学习环境工程核心课程",
            hours: 6,
            scope: "水污染控制工程、大气污染控制工程、固体废物处理等核心章节",
            deliverable: "整理一份环境工程核心知识图谱笔记",
          },
          {
            name: "学习环境监测标准方法",
            hours: 5,
            scope: "水质、大气、土壤、噪声等监测标准方法与采样规范",
            deliverable: "汇总一份环境监测标准方法清单",
          },
          {
            name: "了解环保法规体系",
            hours: 4,
            scope: "环境保护法、水污染防治法、大气污染防治法及相关配套法规",
            deliverable: "梳理一份环保法规体系框架图",
          },
        ],
        related_skills: ["环境科学与工程"],
        defaultDuration: "4周",
        projects: ["整理环境监测标准方法手册", "梳理环保法规体系清单"],
        resources: ["《环境工程学》", "生态环境部官网 mee.gov.cn"],
      },
      {
        phase: "监测与数据分析",
        goal: "掌握监测技术和数据分析工具",
        tasks: [
          {
            name: "学习实验室检测方法",
            hours: 5,
            scope: "分光光度法、色谱法、原子吸收等常用实验室检测方法原理与操作",
            deliverable: "整理一份实验室检测方法操作手册",
          },
          {
            name: "用Python处理1年水质监测数据并出报告",
            hours: 7,
            scope: "Pandas数据清洗、时序分析、异常值识别，水质指标趋势可视化",
            deliverable: "一份完整的水质监测数据分析报告（含图表）",
          },
          {
            name: "完成1次大气污染源采样方案设计",
            hours: 6,
            scope: "采样点布设、采样频率、监测项目、质控措施等方案要素",
            deliverable: "一份大气污染源采样方案设计书",
          },
        ],
        related_skills: ["环境监测与数据分析"],
        defaultDuration: "4周",
        projects: ["用Python处理1年水质监测数据并出报告", "设计1次大气污染源采样方案"],
        resources: ["《环境监测》", "中国环境监测总站 cnemc.cn"],
      },
      {
        phase: "环评与GIS",
        goal: "掌握环评流程和空间分析工具",
        tasks: [
          {
            name: "学习环评导则和排污许可制度",
            hours: 5,
            scope: "环境影响评价技术导则、排污许可证申请与核发技术规范",
            deliverable: "整理一份环评导则与排污许可制度要点笔记",
          },
          {
            name: "为1个建设项目编制环评报告表",
            hours: 8,
            scope: "项目工程分析、环境现状、影响预测、污染防治措施等报告表章节",
            deliverable: "一份完整的建设项目环评报告表",
          },
          {
            name: "用QGIS做1个区域污染源空间分布图",
            hours: 6,
            scope: "QGIS数据导入、坐标投影、符号化渲染、空间分析和出图",
            deliverable: "一张区域污染源空间分布专题图",
          },
        ],
        related_skills: ["环评与法规", "GIS与遥感"],
        defaultDuration: "3周",
        projects: ["为1个建设项目编制环评报告表", "用QGIS做1个区域污染源空间分布图"],
        resources: ["QGIS官方文档 qgis.org", "《环境影响评价技术导则》"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合环保项目产出物为作品集",
            hours: 6,
            scope: "将前阶段产出的环评报告、监测数据分析、碳足迹报告、GIS地图整理为完整环保项目案例",
            deliverable: "一份环保项目作品集（含环评报告、监测分析、碳足迹报告、GIS地图截图）",
          },
          {
            name: "搭建作品集文档与LinkedIn展示",
            hours: 4,
            scope: "用PDF/Notion编排作品集文档（含项目背景、技术方法、成果图表），完善LinkedIn档案突出环保项目经历",
            deliverable: "PDF作品集链接 + LinkedIn公开档案（含项目经历与成果）",
          },
          {
            name: "模拟环保面试（环评流程 + 法规问答 + 碳核算 + 监测分析）",
            hours: 5,
            scope: "完成1道环评流程题（报告表/报告书编制）+ 3道法规问答（环评法/水污染防治法）+ 1道碳核算题 + 1道监测数据分析题",
            deliverable: "环评流程答案 + 法规问答 + 碳核算过程 + 监测分析报告 + 自评清单",
          },
        ],
        related_skills: ["碳核算与气候变化", "环境科学与工程"],
        defaultDuration: "4周",
        projects: ["为1款产品做碳足迹核算报告", "准备环保工程师考试"],
        resources: ["环保工程师考试资料", "ISO 14067碳足迹标准"],
      },
    ],
  },
  {
    jobName: "供应链/物流管理",
    requiredScores: {
      "供应链计划": 4,
      "采购与供应商管理": 4,
      "物流与仓储": 3,
      "ERP系统": 3,
      "数据分析": 2
    },
    skillRefs: [
      { name: "供应链计划", targetLevel: 4 },
      { name: "采购与供应商管理", targetLevel: 4 },
      { name: "物流与仓储", targetLevel: 3 },
      { name: "ERP系统", targetLevel: 3 },
      { name: "数据分析", targetLevel: 2, gapOverride: "库存优化和成本分析，需学习SQL" }
    ],
    baseRoadmap: [
      {
        phase: "供应链基础",
        goal: "建立端到端供应链认知",
        tasks: [
          {
            name: "阅读《供应链管理：战略、规划与运营》",
            hours: 5,
            scope: "供应链战略、需求规划、库存管理、物流网络设计等核心章节",
            deliverable: "一份读书笔记及核心框架思维导图",
          },
          {
            name: "学习S&OP和需求预测方法",
            hours: 5,
            scope: "销售与运营计划（S&OP）流程、时间序列预测、因果模型预测方法",
            deliverable: "一份S&OP流程图及需求预测方法对比表",
          },
          {
            name: "了解采购、物流、库存三大模块",
            hours: 4,
            scope: "采购流程、运输仓储、库存控制模型与关键指标",
            deliverable: "三大模块知识图谱及关键指标清单",
          },
        ],
        related_skills: ["供应链计划"],
        defaultDuration: "4周",
        projects: ["整理采购/物流/库存三大模块知识图谱", "用S&OP方法做一份需求预测"],
        resources: ["《供应链管理：战略、规划与运营》", "物流时代周刊"],
      },
      {
        phase: "采购与物流",
        goal: "掌握采购流程和物流方案设计",
        tasks: [
          {
            name: "为1类物料做供应商评估矩阵",
            hours: 6,
            scope: "供应商评估维度（质量/成本/交付/服务）、权重设定与打分方法",
            deliverable: "一份供应商评估矩阵表及评估报告",
          },
          {
            name: "模拟1次采购谈判并整理策略",
            hours: 5,
            scope: "BATNA、价格谈判、付款条件、交期谈判等技巧与策略",
            deliverable: "一份采购谈判策略总结及复盘记录",
          },
          {
            name: "为1家电商设计区域仓配网络方案",
            hours: 8,
            scope: "仓网布局、库存分布、配送时效与成本优化的网络设计",
            deliverable: "一份区域仓配网络设计方案（含示意图）",
          },
        ],
        related_skills: ["采购与供应商管理", "物流与仓储"],
        defaultDuration: "4周",
        projects: ["为1类物料做供应商评估矩阵", "为1家电商设计区域仓配网络方案"],
        resources: ["《采购与供应链管理》", "中国物流与采购联合会 cflp.org.cn"],
      },
      {
        phase: "ERP与数据分析",
        goal: "掌握ERP系统和数据驱动决策",
        tasks: [
          {
            name: "学习SAP MM/SD模块基础操作",
            hours: 6,
            scope: "物料管理（MM）采购到付款、销售与分销（SD）订单到收款流程",
            deliverable: "完成SAP MM/SD基础操作演练记录",
          },
          {
            name: "用SQL分析1个仓库的库存周转率",
            hours: 5,
            scope: "库存周转率公式、SQL多表JOIN、分组聚合与滞销库存识别",
            deliverable: "一份仓库库存周转率SQL分析报告",
          },
          {
            name: "用Excel做1个ABC分类和安全库存模型",
            hours: 6,
            scope: "ABC分类法、安全库存公式、再订货点设定与数据透视表实现",
            deliverable: "一个含ABC分类与安全库存模型的Excel工具",
          },
        ],
        related_skills: ["ERP系统", "数据分析"],
        defaultDuration: "3周",
        projects: ["用SQL分析1个仓库的库存周转率", "用Excel做1个ABC分类和安全库存模型"],
        resources: ["SAP官方学习平台 learning.sap.com", "LeetCode SQL题库"],
      },
      {
        phase: "项目实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合供应链项目产出物为案例集",
            hours: 5,
            scope: "将前阶段产出的供应链优化方案、采购对比表、仓储流程图、数据分析报告整理为完整供应链项目案例",
            deliverable: "一份供应链项目作品集（含优化方案、采购对比、仓储流程图、数据分析报告）",
          },
          {
            name: "搭建LinkedIn与案例文档作品集",
            hours: 4,
            scope: "完善LinkedIn档案突出供应链项目经历与成果，用Notion/语雀搭建案例文档展示优化方案和数据可视化",
            deliverable: "LinkedIn公开档案 + 案例文档链接（含3个优化案例与数据图表）",
          },
          {
            name: "模拟供应链面试（case + 数据分析 + ERP操作）",
            hours: 6,
            scope: "完成2道供应链case题（库存优化/网络设计）+ 2道数据分析题（Excel/SQL）+ 1次ERP操作演示（SAP MM模块）",
            deliverable: "case方案 + 数据分析过程 + ERP操作截图 + 自评改进清单",
          },
        ],
        related_skills: ["供应链计划", "采购与供应商管理"],
        defaultDuration: "4周",
        projects: ["优化1个模拟供应链案例并做成本节约方案", "准备CPIM认证考试"],
        resources: ["ASCM CPIM认证学习资料", "供应链专栏"],
      },
    ],
  },
  {
    jobName: "心理学/心理咨询师",
    requiredScores: {
      "心理学理论": 4,
      "咨询技术": 4,
      "心理测评": 3,
      "个案管理与督导": 3,
      "团体辅导": 2
    },
    skillRefs: [
      { name: "心理学理论", targetLevel: 4 },
      { name: "咨询技术", targetLevel: 4 },
      { name: "心理测评", targetLevel: 3 },
      { name: "个案管理与督导", targetLevel: 3 },
      { name: "团体辅导", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "理论基础",
        goal: "建立心理学知识体系",
        tasks: [
          {
            name: "学习普通/发展/社会心理学",
            hours: 6,
            scope: "普通心理学心理过程、发展心理学各阶段理论、社会心理学群体行为",
            deliverable: "一份三大心理学分支知识图谱",
          },
          {
            name: "阅读5本咨询经典著作",
            hours: 7,
            scope: "《心理咨询与治疗的理论及实践》《给心理治疗师的礼物》等经典书目",
            deliverable: "5本经典的读书笔记及流派对比表",
          },
          {
            name: "学习咨询伦理规范",
            hours: 4,
            scope: "中国心理学会临床与咨询心理学伦理守则、保密原则与边界",
            deliverable: "一份咨询伦理要点及边界处理清单",
          },
        ],
        related_skills: ["心理学理论"],
        defaultDuration: "4周",
        projects: ["整理普通/发展/社会心理学知识图谱", "阅读5本咨询经典并输出读书笔记"],
        resources: ["《心理学与生活》", "中国心理学会 cps-beijing.org"],
      },
      {
        phase: "咨询技术",
        goal: "掌握基本咨询技能",
        tasks: [
          {
            name: "参加面授或线上咨询技术培训",
            hours: 6,
            scope: "倾听、共情、提问、面质等基本咨询技术系统培训",
            deliverable: "完成培训并取得培训证明或学时记录",
          },
          {
            name: "做20次模拟咨询并录音复盘",
            hours: 8,
            scope: "角色扮演模拟咨询、录音逐字稿分析、技术与流程复盘",
            deliverable: "20次模拟咨询的复盘记录与改进要点",
          },
          {
            name: "整理1份咨询技术案例集",
            hours: 6,
            scope: "不同流派技术在不同议题（焦虑/抑郁/关系）中的应用案例",
            deliverable: "一份咨询技术案例集文档",
          },
        ],
        related_skills: ["咨询技术"],
        defaultDuration: "4周",
        projects: ["做20次模拟咨询并录音复盘", "整理1份咨询技术案例集"],
        resources: ["《心理咨询与治疗的理论及实践》", "简单心理培训课程"],
      },
      {
        phase: "测评与个案",
        goal: "掌握心理测评和个案管理",
        tasks: [
          {
            name: "学习MMPI、SCL-90、SDS等量表使用",
            hours: 5,
            scope: "常用心理测评量表的施测、计分、解释与适用范围",
            deliverable: "一份常用量表使用手册及施测流程",
          },
          {
            name: "为3位来访者做完整测评并出报告",
            hours: 7,
            scope: "测评方案设计、施测、结果解释与干预建议",
            deliverable: "3份完整的心理测评报告",
          },
          {
            name: "整理5份个案Conceptualization报告",
            hours: 8,
            scope: "个案概念化框架、问题成因分析、治疗计划制定",
            deliverable: "5份个案概念化报告文档",
          },
        ],
        related_skills: ["心理测评", "个案管理与督导"],
        defaultDuration: "3周",
        projects: ["为3位来访者做完整测评并出报告", "整理5份个案Conceptualization报告"],
        resources: ["《心理测量学》", "心理测评工具手册"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合心理咨询项目产出物为临床档案袋",
            hours: 5,
            scope: "将前阶段产出的个案记录、咨询逐字稿、测评报告、团体辅导方案整理为完整心理咨询实践档案（脱敏处理）",
            deliverable: "一份临床档案袋（含脱敏个案记录、逐字稿、测评报告、团体方案）",
          },
          {
            name: "整理个案时长记录与临床档案袋",
            hours: 3,
            scope: "汇总个案咨询时长、督导记录、受训经历，按注册系统要求整理临床档案袋，准备注册申请材料",
            deliverable: "个案时长统计表 + 督导记录 + 临床档案袋文档",
          },
          {
            name: "模拟咨询面试（模拟咨询 + 个案概念化 + 心理学理论）",
            hours: 6,
            scope: "完成1次15分钟模拟咨询（含逐字稿反思）+ 1份个案概念化报告 + 5道心理学理论问答（CBT/精神分析/人本）",
            deliverable: "模拟咨询录音/逐字稿 + 个案概念化报告 + 理论问答答案 + 自评清单",
          },
        ],
        related_skills: ["团体辅导", "咨询技术"],
        defaultDuration: "5周",
        projects: ["寻找实习机会并积累个案时长", "准备心理咨询师考试"],
        resources: ["中国心理学会临床注册系统", "壹心理咨询师成长平台"],
      },
    ],
  },
  {
    jobName: "食品科学/营养师",
    requiredScores: {
      "食品科学与工艺": 4,
      "营养学与膳食评估": 4,
      "食品安全与法规": 3,
      "感官评价": 3,
      "注册营养师": 2
    },
    skillRefs: [
      { name: "食品科学与工艺", targetLevel: 4 },
      { name: "营养学与膳食评估", targetLevel: 4 },
      { name: "食品安全与法规", targetLevel: 3 },
      { name: "感官评价", targetLevel: 3 },
      { name: "注册营养师", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "食品与营养基础",
        goal: "建立食品科学知识框架",
        tasks: [
          {
            name: "学习食品化学和微生物学",
            hours: 6,
            scope: "水分、蛋白质、脂质、碳水化合物等食品成分化学及微生物污染与腐败",
            deliverable: "一份食品化学与微生物学知识图谱",
          },
          {
            name: "学习营养学基础",
            hours: 5,
            scope: "能量与宏量/微量营养素、膳食指南、营养标签",
            deliverable: "一份营养学基础要点笔记",
          },
          {
            name: "了解食品安全法规体系",
            hours: 4,
            scope: "食品安全法、GB标准体系、食品生产许可与监管",
            deliverable: "一份食品安全法规体系清单",
          },
        ],
        related_skills: ["食品科学与工艺", "营养学与膳食评估"],
        defaultDuration: "4周",
        projects: ["整理食品化学和微生物学知识图谱", "梳理食品安全法规体系清单"],
        resources: ["《食品化学》", "国家食品安全风险评估中心 cfsa.net.cn"],
      },
      {
        phase: "工艺与评估",
        goal: "掌握工艺设计和膳食评估技能",
        tasks: [
          {
            name: "做5个食品配方实验并记录工艺参数",
            hours: 8,
            scope: "针对5种食品开展配方实验并完整记录工艺参数与结果",
            deliverable: "5份配方实验记录与工艺参数表",
          },
          {
            name: "为3类人群设计一周膳食方案并评估",
            hours: 6,
            scope: "针对儿童、成人、老年等3类人群设计一周膳食方案并进行营养评估",
            deliverable: "3类人群一周膳食方案与评估报告",
          },
          {
            name: "学习感官评价方法",
            hours: 4,
            scope: "学习食品感官评价基本方法、标度与统计分析",
            deliverable: "感官评价方法学习笔记",
          },
        ],
        related_skills: ["食品科学与工艺", "营养学与膳食评估", "感官评价"],
        defaultDuration: "4周",
        projects: ["做5个食品配方实验并记录工艺参数", "为3类人群设计一周膳食方案"],
        resources: ["《食品工艺学》", "中国营养学会 cspen.org.cn"],
      },
      {
        phase: "安全与合规",
        goal: "掌握食品安全法规和HACCP体系",
        tasks: [
          {
            name: "学习HACCP体系和食品标签法规",
            hours: 5,
            scope: "HACCP七大原理、CCP点确定、GB 7718标签法规",
            deliverable: "一份HACCP体系要点及标签法规笔记",
          },
          {
            name: "为1款产品设计HACCP体系并输出文档",
            hours: 8,
            scope: "工艺流程图、危害分析、CCP点确定、监控与纠偏措施",
            deliverable: "一份完整的产品HACCP体系计划书",
          },
          {
            name: "按GB 7718标准完成3款产品标签设计",
            hours: 6,
            scope: "食品名称、配料表、营养成分表、生产者信息等标签要素",
            deliverable: "3款符合GB 7718标准的产品标签设计稿",
          },
        ],
        related_skills: ["食品安全与法规"],
        defaultDuration: "3周",
        projects: ["为1款产品设计HACCP体系文档", "按GB 7718完成3款产品标签设计"],
        resources: ["《HACCP体系与实施》", "GB 7718食品安全国家标准"],
      },
      {
        phase: "认证与实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合营养项目产出物为作品集",
            hours: 5,
            scope: "将前阶段产出的膳食评估报告、感官评价报告、食品安全方案、营养科普内容整理为完整营养实践案例",
            deliverable: "一份营养师作品集（含膳食评估、感官评价、食安方案、科普内容）",
          },
          {
            name: "搭建营养科普账号与作品集文档",
            hours: 4,
            scope: "在小红书/公众号发布5篇以上营养科普内容积累粉丝，用Notion/语雀整理作品集文档展示专业成果",
            deliverable: "科普账号链接（含5篇科普内容） + 作品集文档链接",
          },
          {
            name: "模拟营养师面试（营养评估case + 食品安全法规 + 感官评价）",
            hours: 5,
            scope: "完成1道营养评估case（特殊人群膳食方案）+ 3道食品安全法规问答（GB法典/HACCP）+ 1道感官评价题（三角检验设计）",
            deliverable: "营养评估方案 + 法规问答答案 + 感官评价设计 + 自评改进清单",
          },
        ],
        related_skills: ["注册营养师", "感官评价"],
        defaultDuration: "4周",
        projects: ["组织3次三角检验品评并输出报告", "备考注册营养师考试"],
        resources: ["中国注册营养师官网", "《感官评价基础与应用》"],
      },
    ],
  },
  {
    jobName: "公务员/公共管理",
    requiredScores: {
      "行政职业能力测验": 4,
      "申论写作": 4,
      "公共政策分析": 3,
      "公文写作": 3,
      "面试表达": 2
    },
    skillRefs: [
      { name: "行政职业能力测验", targetLevel: 4 },
      { name: "申论写作", targetLevel: 4 },
      { name: "公共政策分析", targetLevel: 3 },
      { name: "公文写作", targetLevel: 3 },
      { name: "面试表达", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "行测基础",
        goal: "系统学习行测五大模块",
        tasks: [
          {
            name: "学习各模块解题理论",
            hours: 5,
            scope: "言语理解、数量关系、判断推理、资料分析、常识判断五大模块解题方法",
            deliverable: "一份各模块解题理论笔记",
          },
          {
            name: "每天刷50道题",
            hours: 6,
            scope: "按模块刷题、限时训练、错题归类与解析",
            deliverable: "每日50题刷题记录与错题本",
          },
          {
            name: "整理错题本并形成解题模板",
            hours: 5,
            scope: "错题归类、错因分析、解题模板提炼与复盘",
            deliverable: "一份分类错题本及各模块解题模板",
          },
        ],
        related_skills: ["行政职业能力测验"],
        defaultDuration: "4周",
        projects: ["每天刷50道行测题并整理错题本", "形成各模块解题模板"],
        resources: ["粉笔公考题库", "《行政职业能力测验》教材"],
      },
      {
        phase: "申论与政策",
        goal: "提升申论写作和政策理解能力",
        tasks: [
          {
            name: "每周完成2篇申论并对照范文修改",
            hours: 7,
            scope: "归纳概括、综合分析、对策建议、应用文与大作文写作",
            deliverable: "2篇申论成稿及对照范文的修改记录",
          },
          {
            name: "精读10篇政府工作报告并提取素材",
            hours: 5,
            scope: "政府工作报告结构、政策表述、数据与案例提取",
            deliverable: "10篇报告的素材提取笔记",
          },
          {
            name: "学习公共管理学基础",
            hours: 4,
            scope: "公共管理理论、政府职能、公共政策过程与治理",
            deliverable: "一份公共管理学基础知识框架",
          },
        ],
        related_skills: ["申论写作", "公共政策分析"],
        defaultDuration: "4周",
        projects: ["每周完成2篇申论并对照范文修改", "精读10篇政府工作报告提取素材"],
        resources: ["《半月谈》杂志", "中国政府网 gov.cn"],
      },
      {
        phase: "公文与面试",
        goal: "掌握公文写作和面试技巧",
        tasks: [
          {
            name: "按GB/T 9704标准撰写10篇不同类型公文",
            hours: 7,
            scope: "通知、报告、请示、函、纪要等公文格式与行文规范",
            deliverable: "10篇符合GB/T 9704标准的公文作品",
          },
          {
            name: "分析5个热点政策案例并输出研究报告",
            hours: 6,
            scope: "政策背景、目标、措施、成效与问题分析",
            deliverable: "5份热点政策案例研究报告",
          },
          {
            name: "完成20次模拟面试并录音复盘",
            hours: 8,
            scope: "结构化面试题型、答题框架、表达节奏与录音复盘",
            deliverable: "20次模拟面试复盘记录及改进要点",
          },
        ],
        related_skills: ["公文写作", "面试表达"],
        defaultDuration: "3周",
        projects: ["撰写10篇不同类型公文", "完成20次模拟面试并录音复盘"],
        resources: ["GB/T 9704党政机关公文格式", "面试真题库"],
      },
      {
        phase: "冲刺与报考",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合备考产出物为备考档案袋",
            hours: 5,
            scope: "将前阶段产出的申论范文、模考记录、政策分析报告、公文模板整理为完整备考档案袋",
            deliverable: "一份备考档案袋（含申论范文10篇、模考记录、政策分析、公文模板）",
          },
          {
            name: "整理备考档案袋与学习笔记",
            hours: 3,
            scope: "系统整理行测/申论/面试三大模块学习笔记，建立错题本和知识框架图，形成可复用的备考资料库",
            deliverable: "三模块学习笔记 + 错题本 + 知识框架图（电子版）",
          },
          {
            name: "模拟公考面试（结构化 + 无领导小组 + 申论写作）",
            hours: 6,
            scope: "完成3道结构化面试题（综合分析/计划组织/应急应变）+ 1次无领导小组讨论模拟 + 1篇限时申论写作（1500字/60分钟）",
            deliverable: "结构化面试录音 + 无领导小组讨论反馈 + 申论文章 + 自评改进清单",
          },
        ],
        related_skills: ["行政职业能力测验", "申论写作"],
        defaultDuration: "4周",
        projects: ["每周1次全真模考并达到目标分数", "参加1次无领导小组讨论演练"],
        resources: ["中公/华图模考系统", "国家公务员局考录专题 scs.gov.cn"],
      },
    ],
  },
  {
    jobName: "电气工程师",
    requiredScores: {
      "电路与电机学": 4,
      "电力电子与变换器": 4,
      "继电保护与自动化": 3,
      "电力系统仿真": 3,
      "智能电网": 2
    },
    skillRefs: [
      { name: "电路与电机学", targetLevel: 4 },
      { name: "电力电子与变换器", targetLevel: 4 },
      { name: "继电保护与自动化", targetLevel: 3 },
      { name: "电力系统仿真", targetLevel: 3 },
      { name: "智能电网", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "电气基础",
        goal: "建立电气工程核心认知",
        tasks: [
          {
            name: "学习电路原理和电机学",
            hours: 6,
            scope: "学习直流/交流电路分析与各类电机工作原理",
            deliverable: "电路原理与电机学核心笔记",
          },
          {
            name: "学习电力系统分析基础",
            hours: 5,
            scope: "学习电力系统稳态与暂态分析方法",
            deliverable: "电力系统分析基础学习笔记",
          },
          {
            name: "做10道电力系统计算题",
            hours: 5,
            scope: "完成10道电力系统潮流、短路等典型计算题并核对答案",
            deliverable: "10道电力系统计算题解答过程",
          },
        ],
        related_skills: ["电路与电机学"],
        defaultDuration: "4周",
        projects: ["完成10道电力系统计算题", "整理电路原理和电机学知识图谱"],
        resources: ["《电路原理》", "《电机学》"],
      },
      {
        phase: "电力电子与保护",
        goal: "掌握电力电子和继电保护技术",
        tasks: [
          {
            name: "学习DC/DC、DC/AC、PWM控制技术",
            hours: 6,
            scope: "学习DC/DC、DC/AC变换器与PWM控制技术的原理与设计方法",
            deliverable: "电力电子与PWM控制学习笔记",
          },
          {
            name: "学习继电保护基本原理",
            hours: 5,
            scope: "学习线路与元件继电保护配置、整定与原理",
            deliverable: "继电保护原理学习笔记",
          },
          {
            name: "设计1个Buck/Boost变换器并仿真验证",
            hours: 7,
            scope: "完成Buck/Boost变换器参数设计并通过仿真软件验证性能",
            deliverable: "Buck/Boost变换器设计与仿真报告",
          },
        ],
        related_skills: ["电力电子与变换器", "继电保护与自动化"],
        defaultDuration: "4周",
        projects: ["设计1个Buck/Boost变换器并仿真验证", "整理继电保护原理手册"],
        resources: ["《电力电子技术》", "《电力系统继电保护》"],
      },
      {
        phase: "仿真与智能电网",
        goal: "掌握仿真工具和前沿技术",
        tasks: [
          {
            name: "用Simulink搭建3个电力系统仿真模型",
            hours: 7,
            scope: "发电机、变压器、线路、负荷建模与暂态/稳态仿真",
            deliverable: "3个Simulink仿真模型文件及说明",
          },
          {
            name: "为1条线路设计继电保护方案并整定参数",
            hours: 7,
            scope: "保护配置、整定计算、配合曲线与灵敏度校验",
            deliverable: "一份线路继电保护方案及整定计算书",
          },
          {
            name: "调研1个微电网示范项目并输出报告",
            hours: 5,
            scope: "微电网架构、分布式电源、控制策略与运行模式",
            deliverable: "一份微电网示范项目调研报告",
          },
        ],
        related_skills: ["电力系统仿真", "智能电网"],
        defaultDuration: "3周",
        projects: ["用Simulink搭建3个电力系统仿真模型", "调研1个微电网示范项目并输出报告"],
        resources: ["MATLAB/Simulink官方文档", "国家电网技术学院"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合电气项目产出物为作品集",
            hours: 6,
            scope: "将前阶段产出的电气设计图、仿真报告、保护方案、计算书整理为完整电气工程项目案例",
            deliverable: "一份电气工程作品集（含设计图、仿真报告、保护方案、计算书）",
          },
          {
            name: "搭建作品集文档与CAD模型展示",
            hours: 4,
            scope: "用PDF编排作品集文档（含项目背景、设计方案、图纸、仿真截图），上传CAD模型到Autodesk Gallery或网盘公开展示",
            deliverable: "PDF作品集链接 + CAD模型展示链接（含3个以上设计案例）",
          },
          {
            name: "模拟电气面试（电路分析 + 继电保护 + 设计规范 + 项目）",
            hours: 5,
            scope: "完成2道电路分析题（三相/暂态）+ 2道继电保护题（整定计算）+ 3道设计规范问答（GB 50054/GB 50060）+ 1次项目讲解",
            deliverable: "电路分析过程 + 保护整定计算 + 规范问答 + 项目讲解录音 + 自评清单",
          },
        ],
        related_skills: ["继电保护与自动化", "电力电子与变换器"],
        defaultDuration: "4周",
        projects: ["设计1个供配电方案", "准备注册电气工程师考试"],
        resources: ["注册电气工程师考试资料", "《工业与民用配电设计手册》"],
      },
    ],
  },
  {
    jobName: "化学/材料工程师",
    requiredScores: {
      "材料科学与表征": 4,
      "化学合成与工艺": 4,
      "计算材料学": 3,
      "数据分析与绘图": 3,
      "新能源材料": 2
    },
    skillRefs: [
      { name: "材料科学与表征", targetLevel: 4 },
      { name: "化学合成与工艺", targetLevel: 4 },
      { name: "计算材料学", targetLevel: 3 },
      { name: "数据分析与绘图", targetLevel: 3 },
      { name: "新能源材料", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "化学与材料基础",
        goal: "建立材料科学知识框架",
        tasks: [
          {
            name: "学习材料科学基础",
            hours: 6,
            scope: "晶体结构、缺陷、相图、扩散与相变等材料科学核心内容",
            deliverable: "一份材料科学基础知识图谱",
          },
          {
            name: "学习分析化学和表征技术",
            hours: 5,
            scope: "XRD、SEM、TEM、XPS、热分析等表征手段原理与图谱解析",
            deliverable: "一份表征技术原理与图谱解析手册",
          },
          {
            name: "了解材料分类和性能指标",
            hours: 4,
            scope: "金属、陶瓷、高分子、复合材料的分类及力学/物理性能指标",
            deliverable: "一份材料分类与性能指标对照表",
          },
        ],
        related_skills: ["材料科学与表征"],
        defaultDuration: "4周",
        projects: ["整理材料分类和性能指标手册", "梳理分析化学和表征技术知识图谱"],
        resources: ["《材料科学基础》", "《分析化学》"],
      },
      {
        phase: "合成与计算",
        goal: "掌握合成实验和计算工具",
        tasks: [
          {
            name: "完成3个合成实验并记录工艺参数",
            hours: 8,
            scope: "配料、反应条件（温度/时间/搅拌）、产物分离与表征",
            deliverable: "3个合成实验的工艺参数记录表及产物表征报告",
          },
          {
            name: "学习Materials Studio基础",
            hours: 6,
            scope: "建模、几何优化、能量计算、性质分析等基础操作",
            deliverable: "完成Materials Studio基础操作演练",
          },
          {
            name: "用DFT计算1个体系的能带和态密度",
            hours: 7,
            scope: "建模、K点设置、自洽计算、能带与态密度后处理",
            deliverable: "一份DFT计算报告（含能带图与态密度图）",
          },
        ],
        related_skills: ["化学合成与工艺", "计算材料学"],
        defaultDuration: "4周",
        projects: ["完成3个合成实验并记录工艺参数", "用DFT计算1个体系能带和态密度"],
        resources: ["Materials Studio官方文档", "VASP计算软件手册"],
      },
      {
        phase: "表征与数据分析",
        goal: "掌握表征手段和数据处理",
        tasks: [
          {
            name: "完成3组样品的XRD/SEM表征并撰写报告",
            hours: 7,
            scope: "样品制备、测试参数设置、图谱解析与微观形貌分析",
            deliverable: "3组样品的XRD/SEM表征报告",
          },
          {
            name: "用Python处理3组实验数据并绘制图表",
            hours: 6,
            scope: "Pandas数据处理、Matplotlib/Seaborn绘图与数据拟合",
            deliverable: "3组实验数据的Python处理脚本及图表",
          },
          {
            name: "用Origin制作1套符合期刊要求的图组",
            hours: 5,
            scope: "多图层排版、坐标轴格式、配色与导出期刊级图片",
            deliverable: "1套符合期刊要求的Origin图组",
          },
        ],
        related_skills: ["材料科学与表征", "数据分析与绘图"],
        defaultDuration: "3周",
        projects: ["完成3组样品XRD/SEM表征并撰写报告", "用Origin制作1套期刊级图组"],
        resources: ["Origin官方文档 originlab.com", "Python Matplotlib教程"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合材料研究项目产出物为作品集",
            hours: 6,
            scope: "将前阶段产出的实验报告、材料表征数据、合成方案、文献综述整理为完整材料研究项目案例",
            deliverable: "一份材料研究作品集（含实验报告、表征数据图、合成方案、文献综述）",
          },
          {
            name: "搭建ResearchGate与GitHub作品集",
            hours: 4,
            scope: "在ResearchGate上传论文和项目资料展示学术成果，在GitHub上传计算材料学代码（DFT/MD脚本）展示编程能力",
            deliverable: "ResearchGate档案链接 + GitHub仓库链接（含项目说明与代码）",
          },
          {
            name: "模拟材料面试（实验设计 + 表征分析 + 材料原理 + 文献）",
            hours: 5,
            scope: "完成1道实验设计题（正交/DOE）+ 2道表征分析题（XRD/SEM/TEM解读）+ 2道材料原理题 + 1篇文献讲解",
            deliverable: "实验设计方案 + 表征分析答案 + 材料原理解答 + 文献讲解录音 + 自评清单",
          },
        ],
        related_skills: ["新能源材料", "化学合成与工艺"],
        defaultDuration: "4周",
        projects: ["设计1个材料改进方案", "阅读10篇顶刊论文并输出综述"],
        resources: ["Nature/Science期刊", "Materials Project材料数据库"],
      },
    ],
  },
  {
    jobName: "科研人员/科学家",
    requiredScores: {
      "学科专业知识": 4,
      "科研方法论": 4,
      "学术写作": 4,
      "文献管理": 3,
      "学术交流": 3,
      "基金申请": 2
    },
    skillRefs: [
      { name: "学科专业知识", targetLevel: 4 },
      { name: "科研方法论", targetLevel: 4 },
      { name: "学术写作", targetLevel: 4 },
      { name: "文献管理", targetLevel: 3 },
      { name: "学术交流", targetLevel: 3 },
      { name: "基金申请", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "学科深耕",
        goal: "建立学科知识图谱",
        tasks: [
          {
            name: "精读3本学科经典教材",
            hours: 7,
            scope: "学科核心方向经典教材重点章节精读与笔记",
            deliverable: "3本教材的精读笔记及知识框架",
          },
          {
            name: "阅读30篇核心文献",
            hours: 8,
            scope: "近5年领域核心期刊论文，重点阅读方法与结论",
            deliverable: "30篇文献的阅读笔记及对比表",
          },
          {
            name: "整理研究领域时间线和知识图谱",
            hours: 6,
            scope: "领域发展脉络、关键节点、主流方向与前沿问题",
            deliverable: "一份研究领域时间线与知识图谱",
          },
        ],
        related_skills: ["学科专业知识", "文献管理"],
        defaultDuration: "4周",
        projects: ["精读3本学科经典教材并做笔记", "整理研究领域时间线和知识图谱"],
        resources: ["Zotero文献管理工具", "Google Scholar学术搜索"],
      },
      {
        phase: "科研训练",
        goal: "掌握科研全流程和方法论",
        tasks: [
          {
            name: "提出研究问题并设计实验方案",
            hours: 7,
            scope: "问题凝练、假设提出、变量设计、实验流程与对照设置",
            deliverable: "一份完整的研究问题与实验方案设计书",
          },
          {
            name: "学习实验设计和统计推断方法",
            hours: 6,
            scope: "因子设计、随机化、t检验、方差分析、回归等统计方法",
            deliverable: "一份实验设计与统计方法笔记",
          },
          {
            name: "收集和分析1组研究数据",
            hours: 7,
            scope: "数据采集、清洗、统计建模与结果解释",
            deliverable: "一份研究数据分析报告",
          },
        ],
        related_skills: ["科研方法论"],
        defaultDuration: "4周",
        projects: ["提出研究问题并设计完整实验方案", "收集和分析1组研究数据"],
        resources: ["《科学研究方法》", "《实验设计与统计》"],
      },
      {
        phase: "学术写作",
        goal: "掌握论文写作和投稿流程",
        tasks: [
          {
            name: "学习LaTeX排版",
            hours: 5,
            scope: "文档结构、公式排版、图表插入、参考文献管理",
            deliverable: "一份用LaTeX排版的样例文档",
          },
          {
            name: "模仿写作3篇论文初稿",
            hours: 8,
            scope: "IMRaD结构、学术表达、图表说明与参考文献",
            deliverable: "3篇论文初稿（含完整章节结构）",
          },
          {
            name: "为1项研究完成完整论文并投稿",
            hours: 8,
            scope: "论文撰写、图表制作、投稿信撰写与投稿流程",
            deliverable: "一篇完整论文及投稿材料",
          },
        ],
        related_skills: ["学术写作"],
        defaultDuration: "4周",
        projects: ["模仿写作3篇论文初稿", "为1项研究完成完整论文并投稿"],
        resources: ["Overleaf在线LaTeX编辑器", "《科技论文写作指南》"],
      },
      {
        phase: "学术输出",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合科研产出物为学术作品集",
            hours: 7,
            scope: "将前阶段产出的论文初稿、实验数据、文献综述、基金申请书整理为完整科研学术作品集",
            deliverable: "一份科研学术作品集（含论文初稿、实验数据、文献综述、基金申请书）",
          },
          {
            name: "搭建ResearchGate + Google Scholar + arXiv主页",
            hours: 4,
            scope: "完善ResearchGate和Google Scholar学者档案，将论文预印本上传arXiv，建立完整学术公开主页展示研究成果",
            deliverable: "ResearchGate档案 + Google Scholar主页 + arXiv预印本链接",
          },
          {
            name: "模拟学术面试（论文讲解 + 研究计划 + 学术问答）",
            hours: 6,
            scope: "完成1次20分钟论文讲解（含PPT）+ 1份2页研究计划书 + 5道学术问答（方法论/创新点/局限性）",
            deliverable: "论文讲解PPT与录音 + 研究计划书 + 学术问答答案 + 自评改进清单",
          },
        ],
        related_skills: ["学术交流", "基金申请", "学术写作"],
        defaultDuration: "5周",
        projects: ["在学术会议上做1次口头报告", "撰写1份NSFC青年基金申请书初稿"],
        resources: ["国家自然科学基金委 nsfc.gov.cn", "ResearchGate学术社区"],
      },
    ],
  },
  {
    jobName: "记者/编辑/传媒",
    requiredScores: {
      "新闻采写": 4,
      "选题与策划": 4,
      "多媒体制作": 3,
      "数据分析": 3,
      "社交媒体运营": 2
    },
    skillRefs: [
      { name: "新闻采写", targetLevel: 4 },
      { name: "选题与策划", targetLevel: 4 },
      { name: "多媒体制作", targetLevel: 3 },
      { name: "数据分析", targetLevel: 3, gapOverride: "数据新闻趋势，需用Python/Excel挖掘数据" },
      { name: "社交媒体运营", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "新闻基础",
        goal: "建立新闻专业素养",
        tasks: [
          {
            name: "阅读《新闻学概论》",
            hours: 5,
            scope: "新闻本质、新闻价值、新闻伦理、新闻事业等核心理论",
            deliverable: "一份读书笔记及核心理论框架",
          },
          {
            name: "分析10篇优秀报道",
            hours: 6,
            scope: "结构、角度、信源、写作手法与叙事技巧分析",
            deliverable: "10篇优秀报道的分析报告",
          },
          {
            name: "每天写1篇消息或评论练习",
            hours: 7,
            scope: "消息写作五要素、评论观点提炼与论证结构",
            deliverable: "每日1篇消息或评论作品集",
          },
        ],
        related_skills: ["新闻采写"],
        defaultDuration: "4周",
        projects: ["分析10篇优秀报道并输出分析", "每天写1篇消息或评论练习积累作品"],
        resources: ["《新闻学概论》", "澎湃新闻 thepaper.cn"],
      },
      {
        phase: "采编实战",
        goal: "掌握采访和编辑能力",
        tasks: [
          {
            name: "完成5次真实人物采访并成稿",
            hours: 8,
            scope: "采访提纲设计、采访技巧、录音整理与人物稿写作",
            deliverable: "5篇人物采访成稿",
          },
          {
            name: "每周策划2个选题并输出策划案",
            hours: 6,
            scope: "选题角度、信源规划、报道形态与执行路径",
            deliverable: "每周2份选题策划案",
          },
          {
            name: "编辑3篇稿件并学习校对排版",
            hours: 5,
            scope: "稿件编辑、事实核查、校对符号与排版规范",
            deliverable: "3篇编辑后的稿件及校对记录",
          },
        ],
        related_skills: ["选题与策划", "新闻采写"],
        defaultDuration: "4周",
        projects: ["完成5次真实人物采访并成稿", "每周策划2个选题并输出策划案"],
        resources: ["《新闻采访与写作》", "中国青年报 iceo.com.cn"],
      },
      {
        phase: "全媒体与数据",
        goal: "掌握多媒体制作和数据分析",
        tasks: [
          {
            name: "产出5条多媒体新闻作品",
            hours: 7,
            scope: "图文、短视频、音频等多形态新闻内容制作",
            deliverable: "5条多媒体新闻作品",
          },
          {
            name: "用Python抓取并分析1组公开数据",
            hours: 6,
            scope: "Requests/BeautifulSoup抓取、Pandas清洗与基础分析",
            deliverable: "一份公开数据抓取与分析报告",
          },
          {
            name: "完成1篇数据新闻作品并可视化呈现",
            hours: 8,
            scope: "数据故事化、ECharts可视化与交互呈现",
            deliverable: "1篇含可视化的数据新闻作品",
          },
        ],
        related_skills: ["多媒体制作", "数据分析"],
        defaultDuration: "3周",
        projects: ["产出5条多媒体新闻作品", "完成1篇数据新闻作品并可视化"],
        resources: ["ECharts可视化库", "数据新闻手册 datajournalismhandbook.org"],
      },
      {
        phase: "全媒体项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合传媒项目产出物为作品集",
            hours: 5,
            scope: "将前阶段产出的新闻报道合集、专题策划案、多媒体内容、数据新闻整理为完整传媒作品集",
            deliverable: "一份传媒作品集（含新闻报道5篇、专题策划、多媒体内容、数据新闻）",
          },
          {
            name: "搭建自媒体账号与作品集文档",
            hours: 4,
            scope: "运营1个自媒体账号（公众号/视频号/小红书）发布作品积累粉丝，用Notion/语雀整理作品集文档展示代表作品",
            deliverable: "自媒体账号链接（含10篇以上作品） + 作品集文档链接",
          },
          {
            name: "模拟传媒面试（选题策划 + 新闻采写 + 时政问答 + 多媒体）",
            hours: 6,
            scope: "完成1道选题策划题（含角度/采访对象/形态）+ 1篇限时新闻采写（800字/45分钟）+ 3道时政问答 + 1个多媒体制作方案",
            deliverable: "选题策划案 + 新闻稿 + 时政问答答案 + 多媒体方案 + 自评清单",
          },
        ],
        related_skills: ["社交媒体运营", "多媒体制作"],
        defaultDuration: "4周",
        projects: ["策划1个专题报道并制作多形态内容", "运营1个自媒体账号并建立作品集"],
        resources: ["剪映视频剪辑工具", "新榜自媒体数据 newrank.cn"],
      },
    ],
  },
  {
    jobName: "护士/护理",
    requiredScores: {
      "基础护理技术": 4,
      "临床专科护理": 4,
      "护理评估与计划": 3,
      "医患沟通": 3,
      "护理信息学": 2
    },
    skillRefs: [
      { name: "基础护理技术", targetLevel: 4 },
      { name: "临床专科护理", targetLevel: 4 },
      { name: "护理评估与计划", targetLevel: 3 },
      { name: "医患沟通", targetLevel: 3, gapOverride: "护理是人际工作，需参加沟通培训" },
      { name: "护理信息学", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "护理基础",
        goal: "建立护理知识体系",
        tasks: [
          {
            name: "学习基础护理学",
            hours: 6,
            scope: "护理学基本理论、护理程序、基础护理操作规程",
            deliverable: "一份基础护理学知识图谱",
          },
          {
            name: "学习解剖生理药理",
            hours: 5,
            scope: "人体系统解剖、生理功能与常用药物作用机制",
            deliverable: "一份解剖生理药理要点笔记",
          },
          {
            name: "练习核心护理操作",
            hours: 7,
            scope: "无菌技术、注射、输液、生命体征测量等核心操作",
            deliverable: "一份核心护理操作演练记录",
          },
        ],
        related_skills: ["基础护理技术"],
        defaultDuration: "4周",
        projects: ["整理基础护理学知识图谱", "完成核心护理操作演练记录"],
        resources: ["《基础护理学》", "中华护理学会 nursing@cna.org.cn"],
      },
      {
        phase: "临床轮转",
        goal: "积累科室经验和专科能力",
        tasks: [
          {
            name: "在内科/外科/急诊轮转",
            hours: 8,
            scope: "在内科、外科、急诊三大科室完成临床轮转并掌握基本护理流程",
            deliverable: "轮转记录与带教评价",
          },
          {
            name: "选择1-2个专科方向深入学习",
            hours: 6,
            scope: "结合兴趣选择1-2个护理专科方向深入学习核心知识与技能",
            deliverable: "专科方向学习笔记与技能清单",
          },
          {
            name: "整理专科护理常见病例10例",
            hours: 5,
            scope: "收集整理所选专科10个常见病例的护理过程与要点",
            deliverable: "10例专科护理病例汇编",
          },
        ],
        related_skills: ["临床专科护理"],
        defaultDuration: "5周",
        projects: ["在内/外/急诊轮转并整理心得", "整理专科护理常见病例10例"],
        resources: ["《内科护理学》", "丁香园护士频道 dxy.com"],
      },
      {
        phase: "评估与沟通",
        goal: "掌握护理评估和医患沟通",
        tasks: [
          {
            name: "完成20份完整护理评估记录",
            hours: 7,
            scope: "护理评估框架、资料收集、问题诊断与记录规范",
            deliverable: "20份完整的护理评估记录",
          },
          {
            name: "针对5个典型病例制定护理计划",
            hours: 6,
            scope: "护理诊断、目标设定、干预措施与评价",
            deliverable: "5份典型病例护理计划",
          },
          {
            name: "参加1次护患沟通培训并做10次演练",
            hours: 5,
            scope: "沟通模型、共情技巧、冲突处理与情景演练",
            deliverable: "一份护患沟通培训心得及10次演练记录",
          },
        ],
        related_skills: ["护理评估与计划", "医患沟通"],
        defaultDuration: "3周",
        projects: ["完成20份完整护理评估记录", "针对5个典型病例制定护理计划"],
        resources: ["《护理评估》", "护患沟通培训课程"],
      },
      {
        phase: "专科与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合护理项目产出物为临床实习档案袋",
            hours: 5,
            scope: "将前阶段产出的护理计划、评估记录、操作视频、反思日记整理为完整护理临床实习档案袋（脱敏处理）",
            deliverable: "一份临床实习档案袋（含脱敏护理计划、评估记录、操作视频、反思日记）",
          },
          {
            name: "整理临床实习档案袋",
            hours: 3,
            scope: "汇总实习时长、操作项目记录、考核成绩，按医院/学校要求整理临床实习档案袋，准备执业资格考核材料",
            deliverable: "实习时长统计 + 操作项目清单 + 临床档案袋文档",
          },
          {
            name: "模拟护理面试（操作考核 + 案例分析 + 沟通情景）",
            hours: 6,
            scope: "完成2项基础护理操作考核（静脉穿刺/导尿）+ 2道案例分析题（急救/慢病管理）+ 2道沟通情景题（医患/家属）",
            deliverable: "操作考核录像 + 案例分析答案 + 沟通情景应答 + 自评改进清单",
          },
        ],
        related_skills: ["护理信息学", "基础护理技术"],
        defaultDuration: "4周",
        projects: ["备考护士执业资格考试", "学习1款电子病历系统操作"],
        resources: ["护士执业资格考试官网", "电子病历系统培训资料"],
      },
    ],
  },
  {
    jobName: "药剂师/药学",
    requiredScores: {
      "药理学与药物治疗": 4,
      "药物制剂与分析": 4,
      "临床药学实践": 3,
      "药品注册与法规": 3,
      "药物经济学": 2
    },
    skillRefs: [
      { name: "药理学与药物治疗", targetLevel: 4 },
      { name: "药物制剂与分析", targetLevel: 4 },
      { name: "临床药学实践", targetLevel: 3 },
      { name: "药品注册与法规", targetLevel: 3 },
      { name: "药物经济学", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "药学基础",
        goal: "建立药学知识体系",
        tasks: [
          {
            name: "学习药理学和药剂学",
            hours: 6,
            scope: "系统学习药效学、药动学与药剂学剂型基本原理",
            deliverable: "药理学与药剂学核心笔记",
          },
          {
            name: "学习药物化学和分析",
            hours: 5,
            scope: "学习药物化学结构与药物分析方法基本原理",
            deliverable: "药物化学与分析学习笔记",
          },
          {
            name: "了解药品监管法规体系",
            hours: 4,
            scope: "学习药品管理法、GMP/GSP等药品监管法规体系",
            deliverable: "药品监管法规体系梳理文档",
          },
        ],
        related_skills: ["药理学与药物治疗", "药物制剂与分析"],
        defaultDuration: "4周",
        projects: ["整理药理学核心知识图谱", "梳理药品监管法规体系清单"],
        resources: ["《药理学》", "国家药品监督管理局 nmpa.gov.cn"],
      },
      {
        phase: "临床与研发",
        goal: "掌握临床药学或研发技能",
        tasks: [
          {
            name: "整理50种常用药物的药理学笔记",
            hours: 7,
            scope: "适应症、作用机制、不良反应、相互作用与剂量",
            deliverable: "50种常用药物药理学笔记集",
          },
          {
            name: "完成1份制剂处方设计报告",
            hours: 7,
            scope: "剂型选择、辅料筛选、制备工艺与质量评价",
            deliverable: "一份制剂处方设计报告",
          },
          {
            name: "针对5个常见疾病做药物治疗方案分析",
            hours: 6,
            scope: "疾病用药选择、治疗方案比较与用药监护",
            deliverable: "5份常见疾病药物治疗方案分析",
          },
        ],
        related_skills: ["药理学与药物治疗", "药物制剂与分析"],
        defaultDuration: "4周",
        projects: ["整理50种常用药物药理学笔记", "针对5个常见疾病做药物治疗方案分析"],
        resources: ["《临床药物治疗学》", "用药参考数据库"],
      },
      {
        phase: "临床实践与注册",
        goal: "掌握临床药学服务和注册流程",
        tasks: [
          {
            name: "参与药学门诊实习并完成20份记录",
            hours: 8,
            scope: "用药咨询、处方审核、用药教育与记录",
            deliverable: "20份药学门诊实习记录",
          },
          {
            name: "做5次患者用药教育",
            hours: 5,
            scope: "用药指导、依从性管理、不良反应告知",
            deliverable: "5次患者用药教育记录及材料",
          },
          {
            name: "梳理1款药物的注册申报流程",
            hours: 6,
            scope: "注册分类、申报资料、审评流程与关键节点",
            deliverable: "一份药物注册申报流程图及要点",
          },
        ],
        related_skills: ["临床药学实践", "药品注册与法规"],
        defaultDuration: "3周",
        projects: ["参与药学门诊实习完成20份记录", "梳理1款药物注册申报流程"],
        resources: ["《药品注册管理办法》", "药学服务社区"],
      },
      {
        phase: "认证与实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合药学项目产出物为实习档案袋",
            hours: 5,
            scope: "将前阶段产出的药历分析、用药指导方案、药物经济学报告、制剂方案整理为完整药学实践档案",
            deliverable: "一份药学实习档案袋（含药历分析、用药指导、经济学报告、制剂方案）",
          },
          {
            name: "搭建实习档案袋与LinkedIn作品集",
            hours: 4,
            scope: "整理药学实习档案袋（含实习时长、处方审核记录、案例总结），完善LinkedIn档案突出药学实践经历",
            deliverable: "实习档案袋文档 + LinkedIn公开档案（含项目经历与成果）",
          },
          {
            name: "模拟药师面试（药理问答 + 处方审核 + 临床case）",
            hours: 6,
            scope: "完成5道药理学问答（药动学/药物相互作用）+ 3张处方审核题 + 2道临床case题（慢病/特殊人群用药）",
            deliverable: "药理学答案 + 处方审核意见 + 临床case方案 + 自评改进清单",
          },
        ],
        related_skills: ["药物经济学", "临床药学实践"],
        defaultDuration: "4周",
        projects: ["完成1份药物经济学评价报告", "备考执业药师考试"],
        resources: ["执业药师考试官网", "《药物经济学》"],
      },
    ],
  },
  {
    jobName: "健身教练/运动康复",
    requiredScores: {
      "运动生理学": 4,
      "运动康复技术": 4,
      "训练计划设计": 3,
      "运动营养": 3,
      "客户管理": 2
    },
    skillRefs: [
      { name: "运动生理学", targetLevel: 4 },
      { name: "运动康复技术", targetLevel: 4 },
      { name: "训练计划设计", targetLevel: 3 },
      { name: "运动营养", targetLevel: 3 },
      { name: "客户管理", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "运动科学基础",
        goal: "建立运动科学知识框架",
        tasks: [
          {
            name: "学习运动解剖学和生理学",
            hours: 6,
            scope: "骨骼肌起止点、关节运动、能量系统、心肺与神经调节",
            deliverable: "一份运动解剖与生理学知识图谱",
          },
          {
            name: "学习生物力学基础",
            hours: 5,
            scope: "受力分析、杠杆原理、运动力学与常见动作力学",
            deliverable: "一份生物力学基础笔记",
          },
          {
            name: "了解常见运动损伤机制",
            hours: 4,
            scope: "急慢性损伤、过度使用损伤、关节与软组织损伤机制",
            deliverable: "一份常见运动损伤机制手册",
          },
        ],
        related_skills: ["运动生理学"],
        defaultDuration: "4周",
        projects: ["整理运动解剖学和生理学知识图谱", "梳理常见运动损伤机制手册"],
        resources: ["《运动解剖学》", "《运动生理学》"],
      },
      {
        phase: "康复与训练",
        goal: "掌握康复和训练技术",
        tasks: [
          {
            name: "学习肌骨评估和康复手法",
            hours: 6,
            scope: "姿势评估、关节活动度测试、徒手治疗与软组织松解手法",
            deliverable: "一份肌骨评估与康复手法操作手册",
          },
          {
            name: "针对5种常见运动损伤设计康复流程",
            hours: 7,
            scope: "急性期/亚急性期/恢复期分阶段康复方案设计",
            deliverable: "5种常见运动损伤的康复流程方案",
          },
          {
            name: "为减脂/增肌/体能三种目标各设计8周训练计划",
            hours: 8,
            scope: "训练频率、动作选择、负荷进阶与周期化安排",
            deliverable: "3份8周训练计划（减脂/增肌/体能）",
          },
        ],
        related_skills: ["运动康复技术", "训练计划设计"],
        defaultDuration: "4周",
        projects: ["针对5种常见运动损伤设计康复流程", "为3种目标各设计8周训练计划"],
        resources: ["《运动康复学》", "NSCA-CSCS学习资料"],
      },
      {
        phase: "营养与客户管理",
        goal: "掌握运动营养和客户服务能力",
        tasks: [
          {
            name: "为3种训练目标客户设计配套饮食方案",
            hours: 6,
            scope: "能量需求计算、宏量营养素配比与餐单设计",
            deliverable: "3份配套饮食方案及餐单",
          },
          {
            name: "设计1套客户档案和进度追踪模板",
            hours: 5,
            scope: "客户信息、体测数据、训练记录与进度可视化",
            deliverable: "1套客户档案与进度追踪模板",
          },
          {
            name: "学习客户沟通和目标管理技巧",
            hours: 4,
            scope: "需求挖掘、目标设定、动机激励与沟通话术",
            deliverable: "一份客户沟通与目标管理技巧笔记",
          },
        ],
        related_skills: ["运动营养", "客户管理"],
        defaultDuration: "3周",
        projects: ["为3种目标客户设计配套饮食方案", "设计1套客户档案和进度追踪模板"],
        resources: ["《运动营养学》", "薄荷营养师 bohe.cn"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合健身项目产出物为客户案例库",
            hours: 5,
            scope: "将前阶段产出的训练计划、客户效果记录、康复方案、营养指导整理为完整健身教练实践案例库（脱敏处理）",
            deliverable: "一份客户案例库（含脱敏训练计划、效果对比记录、康复方案、营养指导）",
          },
          {
            name: "搭建训练视频账号与客户案例库",
            hours: 4,
            scope: "在抖音/B站/小红书发布训练教学视频积累粉丝，整理客户案例库文档展示训练成果与转化效果",
            deliverable: "视频账号链接（含10条以上教学视频） + 客户案例库文档",
          },
          {
            name: "模拟教练面试（动作演示 + 训练计划设计 + 解剖学）",
            hours: 6,
            scope: "完成3个动作演示与纠错（深蹲/硬拉/卧推）+ 1份针对特殊人群的训练计划设计 + 5道运动解剖学问答",
            deliverable: "动作演示录像 + 训练计划方案 + 解剖学答案 + 自评改进清单",
          },
        ],
        related_skills: ["训练计划设计", "运动康复技术"],
        defaultDuration: "5周",
        projects: ["带5位真实客户训练并记录效果", "考取NSCA-CSCS或NASM-CES认证"],
        resources: ["NSCA官方网站 nsca.com", "NASM认证培训 nasm.org"],
      },
    ],
  },
  {
    jobName: "酒店管理/旅游",
    requiredScores: {
      "酒店运营与管理": 4,
      "客户服务与体验": 4,
      "收益管理与营销": 3,
      "数字化工具": 3,
      "多语言能力": 2
    },
    skillRefs: [
      { name: "酒店运营与管理", targetLevel: 4 },
      { name: "客户服务与体验", targetLevel: 4 },
      { name: "收益管理与营销", targetLevel: 3 },
      { name: "数字化工具", targetLevel: 3 },
      { name: "多语言能力", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "行业认知",
        goal: "了解酒店旅游行业全貌",
        tasks: [
          {
            name: "阅读《饭店管理》",
            hours: 4,
            scope: "通读《饭店管理》核心章节并提炼管理理论框架",
            deliverable: "《饭店管理》阅读笔记",
          },
          {
            name: "分析5个酒店集团运营模式",
            hours: 5,
            scope: "选取5个典型酒店集团对比分析运营模式与定位差异",
            deliverable: "5个酒店集团运营模式对比报告",
          },
          {
            name: "了解OTA和分销渠道",
            hours: 4,
            scope: "学习酒店OTA平台与各类分销渠道运作机制",
            deliverable: "OTA与分销渠道知识梳理文档",
          },
        ],
        related_skills: ["酒店运营与管理"],
        defaultDuration: "4周",
        projects: ["分析5个酒店集团运营模式并输出报告", "梳理OTA和分销渠道清单"],
        resources: ["《饭店管理》", "迈点网 mead.cc"],
      },
      {
        phase: "运营实战",
        goal: "掌握一线运营技能",
        tasks: [
          {
            name: "在酒店/旅行社实习轮岗",
            hours: 8,
            scope: "前厅、客房、餐饮、销售等部门轮岗实习",
            deliverable: "一份轮岗实习心得及岗位记录",
          },
          {
            name: "梳理1家酒店客户旅程地图并设计改进方案",
            hours: 7,
            scope: "预订-入住-在店-离店全旅程触点分析与改进",
            deliverable: "一份客户旅程地图及改进方案",
          },
          {
            name: "完成10次客诉情景模拟演练",
            hours: 5,
            scope: "客诉处理流程、安抚话术、补偿方案与复盘",
            deliverable: "10次客诉情景演练记录及复盘",
          },
        ],
        related_skills: ["酒店运营与管理", "客户服务与体验"],
        defaultDuration: "4周",
        projects: ["梳理1家酒店客户旅程地图并设计改进", "完成10次客诉情景模拟演练"],
        resources: ["《酒店客户服务》", "携程酒店学院"],
      },
      {
        phase: "收益与数字化",
        goal: "掌握收益管理和数字化工具",
        tasks: [
          {
            name: "学习RevPAR等核心指标和收益管理决策",
            hours: 5,
            scope: "RevPAR、ADR、OCC等指标、定价策略与收益管理模型",
            deliverable: "一份收益管理核心指标与决策笔记",
          },
          {
            name: "设计1个OTA渠道营销方案",
            hours: 7,
            scope: "渠道选择、产品包装、价格策略与活动排期",
            deliverable: "一份OTA渠道营销方案",
          },
          {
            name: "完成Opera PMS从入住到结账的完整流程演练",
            hours: 6,
            scope: "预订、入住、房态管理、账务与结账的Opera操作",
            deliverable: "完成Opera PMS完整流程演练记录",
          },
        ],
        related_skills: ["收益管理与营销", "数字化工具"],
        defaultDuration: "3周",
        projects: ["设计1个OTA渠道营销方案", "完成Opera PMS完整流程演练"],
        resources: ["Opera PMS官方培训", "《酒店收益管理》"],
      },
      {
        phase: "管理提升",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合酒店项目产出物为实习档案",
            hours: 5,
            scope: "将前阶段产出的运营数据、客户旅程图、收益管理方案、服务话术整理为完整酒店管理实践档案",
            deliverable: "一份酒店管理实习档案（含运营数据、客户旅程图、收益方案、服务话术）",
          },
          {
            name: "搭建实习档案与LinkedIn作品集",
            hours: 4,
            scope: "整理实习档案袋（含实习岗位、业绩数据、案例总结），完善LinkedIn档案突出酒店管理实践经历与多语言能力",
            deliverable: "实习档案袋文档 + LinkedIn公开档案（含项目经历与业绩）",
          },
          {
            name: "模拟酒店面试（情景模拟 + 收益管理case + 英语口语）",
            hours: 6,
            scope: "完成2道情景模拟题（客诉处理/前台接待）+ 1道收益管理case（RevPAR优化）+ 1次10分钟英语口语面试",
            deliverable: "情景模拟应答 + 收益管理方案 + 英语口语录音 + 自评改进清单",
          },
        ],
        related_skills: ["多语言能力", "客户服务与体验"],
        defaultDuration: "4周",
        projects: ["完成1套酒店前台英语话术模板", "准备CHA行业认证"],
        resources: ["酒店管理CHA认证资料", "《酒店管理者的领导力》"],
      },
    ],
  },
  {
    jobName: "艺术家/插画师",
    requiredScores: {
      "造型与表现": 4,
      "数字绘画": 4,
      "创意与叙事": 3,
      "商业应用": 3,
      "个人品牌": 2
    },
    skillRefs: [
      { name: "造型与表现", targetLevel: 4 },
      { name: "数字绘画", targetLevel: 4 },
      { name: "创意与叙事", targetLevel: 3 },
      { name: "商业应用", targetLevel: 3 },
      { name: "个人品牌", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "基础训练",
        goal: "夯实造型基础",
        tasks: [
          {
            name: "每天2小时素描/色彩练习",
            hours: 6,
            scope: "每日进行2小时素描与色彩基础练习并坚持一个阶段",
            deliverable: "阶段性素描与色彩练习作品集",
          },
          {
            name: "临摹10张大师作品并写分析笔记",
            hours: 5,
            scope: "选取10张大师作品临摹并撰写构图、色彩等分析笔记",
            deliverable: "10张临摹作品及分析笔记",
          },
          {
            name: "学习透视和人体结构",
            hours: 5,
            scope: "系统学习一点/两点透视原理与人体解剖结构",
            deliverable: "透视与人体结构学习笔记",
          },
        ],
        related_skills: ["造型与表现"],
        defaultDuration: "4周",
        projects: ["临摹10张大师作品并写分析笔记", "完成1套人体结构练习作品"],
        resources: ["《伯里曼人体结构绘画教学》", "Proko绘画教程 proko.com"],
      },
      {
        phase: "数字创作",
        goal: "掌握数字工具和风格",
        tasks: [
          {
            name: "学习Procreate/Photoshop数字绘画",
            hours: 6,
            scope: "笔刷使用、图层管理、数字上色与导出流程",
            deliverable: "完成Procreate/Photoshop基础操作作品",
          },
          {
            name: "创作10张原创插画作品",
            hours: 8,
            scope: "从草图到成稿的完整创作流程，尝试不同主题与构图",
            deliverable: "10张原创插画作品",
          },
          {
            name: "建立个人风格和视觉语言",
            hours: 6,
            scope: "风格调研、元素提炼、配色与笔触风格化",
            deliverable: "一份个人风格视觉语言板",
          },
        ],
        related_skills: ["数字绘画"],
        defaultDuration: "4周",
        projects: ["创作10张原创插画作品", "建立个人风格视觉语言板"],
        resources: ["Procreate官方教程", "ArtStation作品社区 artstation.com"],
      },
      {
        phase: "叙事与商业",
        goal: "掌握视觉叙事和商业应用",
        tasks: [
          {
            name: "为1个故事或品牌创作5张系列插画",
            hours: 8,
            scope: "系列插画主题统一性、叙事节奏与视觉连贯性",
            deliverable: "5张系列插画作品",
          },
          {
            name: "完成1个出版或广告插画模拟委托",
            hours: 7,
            scope: "需求沟通、草图确认、成稿交付与修改流程",
            deliverable: "1个完整的模拟委托项目交付物",
          },
          {
            name: "了解插画在出版/广告/游戏/文创中的应用",
            hours: 5,
            scope: "不同应用场景的插画需求、规格与商业流程",
            deliverable: "一份插画商业应用领域调研报告",
          },
        ],
        related_skills: ["创意与叙事", "商业应用"],
        defaultDuration: "3周",
        projects: ["为1个故事/品牌创作5张系列插画", "完成1个插画模拟委托"],
        resources: ["《插画设计基础》", "Behance设计社区 behance.net"],
      },
      {
        phase: "商业与展示",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合插画项目产出物为商业作品集",
            hours: 6,
            scope: "将前阶段产出的插画作品集、商业委托案例、创作过程记录整理为完整商业插画作品集",
            deliverable: "一份插画商业作品集（含系列插画、委托案例、创作过程记录）",
          },
          {
            name: "搭建站酷/Behance/小红书与个人网站",
            hours: 5,
            scope: "在站酷、Behance上传高质量作品集，在小红书发布创作过程内容积累粉丝，搭建个人网站作为作品集入口",
            deliverable: "站酷/Behance作品集链接 + 小红书账号 + 个人网站链接（含20张以上作品）",
          },
          {
            name: "模拟插画面试（作品集讲解 + 命题创作 + 商业理解）",
            hours: 6,
            scope: "完成1次15分钟作品集讲解 + 1张限时命题创作（4小时）+ 3道商业理解问答（报价/版权/客户沟通）",
            deliverable: "作品集讲解录像 + 命题创作作品 + 商业问答答案 + 自评改进清单",
          },
        ],
        related_skills: ["个人品牌", "数字绘画"],
        defaultDuration: "5周",
        projects: ["接2-3个商业委托并交付", "搭建个人作品集网站并运营社交媒体"],
        resources: ["站酷海洛创意平台", "小红书创作者中心"],
      },
    ],
  },
  {
    jobName: "建筑师",
    requiredScores: {
      "建筑设计与表达": 4,
      "建筑技术与规范": 4,
      "数字化设计": 3,
      "建筑历史与理论": 3,
      "可持续建筑": 2
    },
    skillRefs: [
      { name: "建筑设计与表达", targetLevel: 4 },
      { name: "建筑技术与规范", targetLevel: 4 },
      { name: "数字化设计", targetLevel: 3 },
      { name: "建筑历史与理论", targetLevel: 3 },
      { name: "可持续建筑", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "设计基础",
        goal: "建立建筑设计能力",
        tasks: [
          {
            name: "学习建筑史和理论",
            hours: 5,
            scope: "系统学习中西方建筑史与建筑理论发展脉络",
            deliverable: "建筑史与理论学习笔记",
          },
          {
            name: "每周1个快题练习积累10个方案",
            hours: 6,
            scope: "每周完成1个建筑快题设计练习累计10个方案",
            deliverable: "10个快题设计方案集",
          },
          {
            name: "学习手绘和模型制作",
            hours: 5,
            scope: "学习建筑手绘技法与实体/数字模型制作方法",
            deliverable: "手绘与模型制作练习作品",
          },
        ],
        related_skills: ["建筑设计与表达", "建筑历史与理论"],
        defaultDuration: "4周",
        projects: ["每周1个快题练习积累10个方案", "完成1个建筑模型制作"],
        resources: ["《建筑空间组合论》", "ArchDaily建筑网站 archdaily.cn"],
      },
      {
        phase: "技术与数字化",
        goal: "掌握技术规范和数字化工具",
        tasks: [
          {
            name: "学习建筑构造和防火规范",
            hours: 5,
            scope: "学习建筑构造原理与建筑防火设计规范核心条文",
            deliverable: "建筑构造与防火规范学习笔记",
          },
          {
            name: "用Revit完成1个建筑模型BIM正向设计",
            hours: 8,
            scope: "使用Revit完成1个建筑模型从方案到施工图BIM正向设计",
            deliverable: "Revit BIM正向设计模型与图纸",
          },
          {
            name: "用Rhino+Grasshopper完成1个参数化设计实验",
            hours: 7,
            scope: "使用Rhino与Grasshopper完成1个参数化设计实验并验证",
            deliverable: "参数化设计实验模型与说明文档",
          },
        ],
        related_skills: ["建筑技术与规范", "数字化设计"],
        defaultDuration: "4周",
        projects: ["用Revit完成1个BIM正向设计", "用Rhino+Grasshopper完成1个参数化实验"],
        resources: ["Revit官方教程", "Grasshopper官方文档"],
      },
      {
        phase: "综合设计",
        goal: "完成完整的建筑设计方案",
        tasks: [
          {
            name: "完成1个完整的住宅或公共建筑设计方案",
            hours: 8,
            scope: "完成1个住宅或公共建筑从概念到方案深度的完整设计",
            deliverable: "完整建筑设计方案文本与图纸",
          },
          {
            name: "为1个建筑方案完成构造详图和材料选型",
            hours: 6,
            scope: "针对1个建筑方案完成关键节点构造详图与材料选型",
            deliverable: "构造详图集与材料选型表",
          },
          {
            name: "用Lumion完成渲染表达",
            hours: 5,
            scope: "使用Lumion完成建筑方案渲染、动画与表达图",
            deliverable: "Lumion渲染图与动画",
          },
        ],
        related_skills: ["建筑设计与表达", "数字化设计"],
        defaultDuration: "4周",
        projects: ["完成1个完整建筑设计方案", "用Lumion完成渲染表达"],
        resources: ["Lumion官方教程", "《建筑设计资料集》"],
      },
      {
        phase: "项目与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合建筑设计方案、效果图、技术图纸与理论文章成完整项目案例",
            hours: 6,
            scope: "将前阶段产出的建筑方案文本、Lumion效果图、构造详图、参数化模型与1篇理论文章整合为完整设计项目档案",
            deliverable: "1份建筑项目作品集文档（含方案文本、效果图、技术图纸、理论文章）",
          },
          {
            name: "搭建作品集并投稿Dezeen/ArchDaily展示",
            hours: 4,
            scope: "用Notion/语雀整理作品集页面，并按Dezeen、ArchDaily投稿规范准备项目展示素材",
            deliverable: "1个可分享的作品集链接 + 1份Dezeen/ArchDaily投稿素材包",
          },
          {
            name: "模拟一级注册建筑师面试与能力自测",
            hours: 5,
            scope: "围绕设计概念讲解、建筑技术规范、建筑历史理论3个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["可持续建筑", "建筑技术与规范"],
        defaultDuration: "4周",
        projects: ["整理个人作品集", "分析5个经典案例并撰写理论文章"],
        resources: ["一级注册建筑师考试资料", "Dezeen设计杂志 dezeen.com"],
      },
    ],
  },
  {
    jobName: "航空航天工程师",
    requiredScores: {
      "空气动力学": 4,
      "飞行器结构设计": 4,
      "飞行控制与导航": 3,
      "推进系统": 3,
      "航天器设计": 2
    },
    skillRefs: [
      { name: "空气动力学", targetLevel: 4 },
      { name: "飞行器结构设计", targetLevel: 4 },
      { name: "飞行控制与导航", targetLevel: 3 },
      { name: "推进系统", targetLevel: 3 },
      { name: "航天器设计", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "力学与气动",
        goal: "建立航空力学基础",
        tasks: [
          {
            name: "学习空气动力学原理",
            hours: 5,
            scope: "空气动力学基本方程（连续性/伯努利/纳维-斯托克斯）、升力阻力机理、边界层理论",
            deliverable: "整理一份空气动力学核心知识笔记，含公式推导和图示",
          },
          {
            name: "学习结构力学基础",
            hours: 4,
            scope: "应力应变分析、梁的弯曲与剪切、结构稳定性、薄壁结构力学",
            deliverable: "完成结构力学基础练习题集，输出知识框架思维导图",
          },
          {
            name: "用XFLR5或ANSYS完成3个翼型流场分析",
            hours: 6,
            scope: "XFLR5/ANSYS Fluent软件操作，翼型几何建模、网格划分、边界条件设置、流场仿真后处理",
            deliverable: "3个翼型流场分析报告（含压力分布图、升阻比曲线对比）",
          },
        ],
        related_skills: ["空气动力学"],
        defaultDuration: "4周",
        projects: ["用XFLR5/ANSYS完成3个翼型流场分析", "整理空气动力学知识图谱"],
        resources: ["《空气动力学》", "XFLR5官方文档 xflr5.tech"],
      },
      {
        phase: "结构与控制",
        goal: "掌握结构设计和飞控系统",
        tasks: [
          {
            name: "学习飞行器结构设计原理",
            hours: 5,
            scope: "飞行器结构布局、传力路径分析、结构优化设计、疲劳与损伤容限",
            deliverable: "整理飞行器结构设计原理知识图谱",
          },
          {
            name: "学习控制理论和惯性导航",
            hours: 4,
            scope: "经典控制理论（PID/根轨迹/频域分析）、惯性导航原理、卡尔曼滤波",
            deliverable: "完成控制理论基础习题，梳理惯导系统工作流程图",
          },
          {
            name: "用ANSYS完成1个机翼结构有限元分析",
            hours: 6,
            scope: "ANSYS Mechanical结构建模、网格划分、材料属性设置、载荷与边界条件、应力应变后处理",
            deliverable: "1份机翼结构有限元分析报告（含应力云图和变形图）",
          },
        ],
        related_skills: ["飞行器结构设计", "飞行控制与导航"],
        defaultDuration: "4周",
        projects: ["用ANSYS完成1个机翼结构有限元分析", "整理飞控系统知识图谱"],
        resources: ["《飞行器结构力学》", "《自动控制原理》"],
      },
      {
        phase: "推进与航天器",
        goal: "掌握推进系统和航天器设计",
        tasks: [
          {
            name: "对比分析3种发动机的性能特点",
            hours: 5,
            scope: "涡扇/涡喷/火箭发动机的工作原理、推力比、比冲、燃油效率等性能指标对比",
            deliverable: "3种发动机性能对比分析报告（含参数对比表和适用场景分析）",
          },
          {
            name: "用MATLAB/Simulink完成1个飞控系统仿真",
            hours: 7,
            scope: "MATLAB/Simulink搭建飞控回路，PID控制器设计、状态空间建模、仿真参数调试",
            deliverable: "1套飞控系统Simulink仿真模型及仿真结果分析报告",
          },
          {
            name: "用STK完成1个卫星轨道设计",
            hours: 6,
            scope: "STK卫星工具包操作，轨道参数设置（六根数）、覆盖分析、地面站通信链路",
            deliverable: "1份卫星轨道设计方案（含轨道参数和覆盖分析图）",
          },
        ],
        related_skills: ["推进系统", "航天器设计"],
        defaultDuration: "3周",
        projects: ["用MATLAB/Simulink完成1个飞控仿真", "用STK完成1个卫星轨道设计"],
        resources: ["MATLAB官方文档", "STK卫星工具包文档"],
      },
      {
        phase: "综合项目",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合飞行器设计方案、CFD仿真、结构分析与控制系统设计成完整项目",
            hours: 7,
            scope: "将前阶段产出的飞行器概念方案、CFD气动仿真结果、结构强度分析、飞控系统Simulink模型整合为完整工程项目案例",
            deliverable: "1份飞行器设计项目技术报告（含方案、CFD、结构、飞控4部分）",
          },
          {
            name: "搭建GitHub技术作品集并整理竞赛作品",
            hours: 4,
            scope: "在GitHub建立个人主页，上传仿真代码、MATLAB模型、技术报告，整理1份航空类竞赛（如无人机设计）作品资料",
            deliverable: "1个GitHub作品集链接 + 1份竞赛作品展示文档",
          },
          {
            name: "模拟航空航天工程师面试与能力自测",
            hours: 6,
            scope: "围绕空气动力学、结构力学、飞控原理、项目经验4个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["空气动力学", "飞行器结构设计"],
        defaultDuration: "4周",
        projects: ["设计1个飞行器概念方案", "参加航空类竞赛（如无人机设计）"],
        resources: ["AIAA美国航空航天学会 aiaa.org", "中国航空学会 csaa.org.cn"],
      },
    ],
  },
  {
    jobName: "销售/商务BD",
    requiredScores: {
      "客户开发": 4,
      "产品介绍": 4,
      "商务谈判": 3,
      "CRM系统": 3,
      "行业知识": 2
    },
    skillRefs: [
      { name: "客户开发", targetLevel: 4 },
      { name: "产品介绍", targetLevel: 4 },
      { name: "商务谈判", targetLevel: 3 },
      { name: "CRM系统", targetLevel: 3 },
      { name: "行业知识", targetLevel: 2, gapOverride: "专业感来源，需深入1-2个行业" }
    ],
    baseRoadmap: [
      {
        phase: "销售基础认知",
        goal: "理解销售本质和方法论",
        tasks: [
          {
            name: "阅读《销售圣经》和《影响力》",
            hours: 5,
            scope: "《销售圣经》销售流程方法论、《影响力》六大说服原理（互惠/承诺/社会认同/喜好/权威/稀缺）",
            deliverable: "读书笔记，提炼核心销售原则和话术模板",
          },
          {
            name: "分析5个优秀销售案例",
            hours: 4,
            scope: "选取5个不同行业的经典销售案例，分析客户痛点、销售策略和成交关键点",
            deliverable: "5个销售案例的分析报告（含策略拆解和可复用方法）",
          },
          {
            name: "整理销售知识框架",
            hours: 4,
            scope: "梳理销售全流程知识体系：获客-需求挖掘-产品介绍-异议处理-成交-复购",
            deliverable: "一份销售知识框架手册（含流程图和关键节点要点）",
          },
        ],
        related_skills: ["客户开发"],
        defaultDuration: "3周",
        projects: ["分析5个优秀销售案例并输出报告", "整理销售知识框架手册"],
        resources: ["《销售圣经》", "《影响力》"],
      },
      {
        phase: "话术与产品",
        goal: "掌握产品介绍和话术能力",
        tasks: [
          {
            name: "整理1份完整产品FAB话术手册",
            hours: 6,
            scope: "FAB法则（Feature特性/Advantage优势/Benefit利益），针对产品的每个卖点撰写话术",
            deliverable: "1份产品FAB话术手册（覆盖核心卖点及对应话术）",
          },
          {
            name: "每天1次产品介绍演练并录像复盘",
            hours: 5,
            scope: "模拟客户场景进行产品介绍演练，录像后回看复盘语速/表情/逻辑/互动",
            deliverable: "至少7段演练录像和对应的复盘改进笔记",
          },
          {
            name: "学习FAB销售法则",
            hours: 4,
            scope: "FAB法则原理、SPIN提问法、顾问式销售技巧",
            deliverable: "FAB法则应用笔记和SPIN提问清单模板",
          },
        ],
        related_skills: ["产品介绍"],
        defaultDuration: "3周",
        projects: ["整理1份完整产品FAB话术手册", "每天1次产品介绍演练并录像复盘"],
        resources: ["《SPIN销售法》", "销售易CRM学习资料"],
      },
      {
        phase: "谈判与CRM",
        goal: "掌握商务谈判和客户管理",
        tasks: [
          {
            name: "完成10次谈判角色扮演演练",
            hours: 6,
            scope: "模拟采购/价格/合同条款等谈判场景，练习开场/报价/让步/成交技巧",
            deliverable: "10次谈判演练记录及复盘总结",
          },
          {
            name: "在1款CRM系统中搭建销售漏斗管理流程",
            hours: 5,
            scope: "在Salesforce/销售易等CRM中配置线索-商机-报价-成交流程，设置阶段和转化率",
            deliverable: "1套完整的CRM销售漏斗流程配置及操作文档",
          },
          {
            name: "复盘3个真实谈判案例并优化策略",
            hours: 4,
            scope: "选取3个亲身经历或公开的谈判案例，分析得失并提炼改进策略",
            deliverable: "3个谈判案例复盘报告及优化后的策略清单",
          },
        ],
        related_skills: ["商务谈判", "CRM系统"],
        defaultDuration: "3周",
        projects: ["完成10次谈判角色扮演演练", "在CRM系统中搭建销售漏斗流程"],
        resources: ["《优势谈判》", "Salesforce官方培训"],
      },
      {
        phase: "实战练习",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合客户开发记录、谈判复盘、行业研究与CRM数据成业绩案例",
            hours: 5,
            scope: "将前阶段产出的客户开发记录、商务谈判复盘、行业研究报告、CRM销售漏斗数据整合为完整业绩案例",
            deliverable: "1份销售业绩案例文档（含客户开发、谈判复盘、行业研究、CRM数据）",
          },
          {
            name: "搭建LinkedIn主页与业绩案例库",
            hours: 3,
            scope: "完善LinkedIn个人主页，整理3-5个标杆业绩案例（含背景、动作、结果数据）形成可分享案例库",
            deliverable: "1个LinkedIn主页链接 + 1份3-5个业绩案例库文档",
          },
          {
            name: "销售情景模拟与谈判演练能力自测",
            hours: 4,
            scope: "围绕销售情景模拟、商务谈判演练、行业知识3个维度，自测10道题并完成1次角色扮演录音复盘",
            deliverable: "10道题回答记录 + 1次角色扮演录音 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["客户开发", "行业知识", "产品介绍"],
        defaultDuration: "5周",
        projects: ["完成50个真实客户接触并复盘", "完成1份目标行业研究报告"],
        resources: ["领英销售导航器 linkedin.com", "天眼查企业数据 tianyancha.com"],
      },
    ],
  },
  {
    jobName: "园林/风景园林设计师",
    requiredScores: {
      "植物与生态": 4,
      "园林设计": 4,
      "数字化设计工具": 3,
      "风景园林工程": 3,
      "生态修复与可持续": 2
    },
    skillRefs: [
      { name: "植物与生态", targetLevel: 4 },
      { name: "园林设计", targetLevel: 4 },
      { name: "数字化设计工具", targetLevel: 3 },
      { name: "风景园林工程", targetLevel: 3 },
      { name: "生态修复与可持续", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "植物与设计基础",
        goal: "建立园林核心知识",
        tasks: [
          {
            name: "学习园林树木学和花卉学",
            hours: 5,
            scope: "常见园林树木分类、形态识别、生态习性、季相变化；花卉分类和观赏特性",
            deliverable: "整理园林植物知识图谱（含50种以上常见植物的习性卡片）",
          },
          {
            name: "学习园林设计原理",
            hours: 4,
            scope: "园林空间构图、尺度比例、色彩搭配、景观轴线、视线分析等设计原理",
            deliverable: "园林设计原理笔记和构图分析图集",
          },
          {
            name: "临摹10个优秀景观案例",
            hours: 6,
            scope: "选取10个经典景观项目（公园/广场/住区），分析总平面/功能分区/植物配置/流线",
            deliverable: "10个案例的临摹图纸和分析笔记",
          },
        ],
        related_skills: ["植物与生态", "园林设计"],
        defaultDuration: "4周",
        projects: ["临摹10个优秀景观案例并分析", "整理园林树木学知识图谱"],
        resources: ["《园林树木学》", "Gooood景观网 gooood.cn"],
      },
      {
        phase: "数字化与工程",
        goal: "掌握工具和工程知识",
        tasks: [
          {
            name: "学习CAD/SketchUp/Lumion",
            hours: 5,
            scope: "AutoCAD二维制图、SketchUp三维建模、Lumion渲染基础操作和常用工具",
            deliverable: "3款软件的基础操作练习文件",
          },
          {
            name: "学习园林工程基础",
            hours: 4,
            scope: "土方工程、水景工程、园路铺装、假山工程、给排水等园林工程知识",
            deliverable: "园林工程基础知识手册",
          },
          {
            name: "用SketchUp+Lumion完成1个景观方案建模和渲染",
            hours: 7,
            scope: "从CAD底图到SketchUp建模再到Lumion渲染，完成完整景观方案可视化",
            deliverable: "1套景观方案三维模型和渲染效果图（多角度）",
          },
        ],
        related_skills: ["数字化设计工具", "风景园林工程"],
        defaultDuration: "4周",
        projects: ["用SketchUp+Lumion完成1个景观建模和渲染", "整理园林工程基础知识手册"],
        resources: ["SketchUp官方教程", "《园林工程》"],
      },
      {
        phase: "设计实战",
        goal: "完成完整的景观设计方案",
        tasks: [
          {
            name: "完成3个小型景观项目（庭院/小区/公园节点）",
            hours: 8,
            scope: "从场地分析到方案设计，完成3种不同尺度的景观项目全流程设计",
            deliverable: "3个景观项目方案文本（含总平面/效果图/植物配置表）",
          },
          {
            name: "为1个场地设计完整植物配置方案",
            hours: 6,
            scope: "针对具体场地，完成乔木/灌木/地被三层植物配置，考虑季相/色彩/生态",
            deliverable: "1份植物配置方案（含植物清单表和配置平面图）",
          },
          {
            name: "完成1套CAD施工图绘制",
            hours: 7,
            scope: "绘制总平面/分区平面/铺装/种植/水景/园路等施工图，掌握制图规范",
            deliverable: "1套完整的CAD施工图（含图框/标注/材料说明）",
          },
        ],
        related_skills: ["园林设计", "植物与生态"],
        defaultDuration: "4周",
        projects: ["完成3个小型景观项目方案", "完成1套CAD施工图绘制"],
        resources: ["《植物造景》", "AutoCAD官方文档"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合设计图纸、植物配置方案、效果图与生态修复方案成完整项目",
            hours: 6,
            scope: "将前阶段产出的园林设计图纸、植物配置方案、Lumion效果图、生态修复方案整合为完整风景园林项目案例",
            deliverable: "1份风景园林项目作品集文档（含图纸、植物配置、效果图、生态修复方案）",
          },
          {
            name: "搭建作品集并发布到站酷/Behance展示",
            hours: 4,
            scope: "用Notion/语雀整理作品集页面，并按站酷、Behance平台规范上传3-5个设计作品",
            deliverable: "1个可分享作品集链接 + 站酷/Behance平台作品展示",
          },
          {
            name: "模拟注册景观设计师面试与能力自测",
            hours: 5,
            scope: "围绕设计讲解、植物知识、园林工程做法3个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["生态修复与可持续", "风景园林工程"],
        defaultDuration: "4周",
        projects: ["为1个场地设计海绵城市雨水管理方案", "准备注册景观设计师考试"],
        resources: ["《海绵城市建设技术指南》", "注册景观设计师考试资料"],
      },
    ],
  },
  {
    jobName: "城乡规划师",
    requiredScores: {
      "城市与区域规划原理": 4,
      "国土空间规划": 4,
      "规划设计与表达": 4,
      "数字化规划工具": 3,
      "规划法规与政策": 3,
      "城市设计与公共空间": 3,
      "城市经济与交通": 2
    },
    skillRefs: [
      { name: "城市与区域规划原理", targetLevel: 4 },
      { name: "国土空间规划", targetLevel: 4 },
      { name: "规划设计与表达", targetLevel: 4 },
      { name: "数字化规划工具", targetLevel: 3 },
      { name: "规划法规与政策", targetLevel: 3 },
      { name: "城市设计与公共空间", targetLevel: 3 },
      { name: "城市经济与交通", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "规划理论基础",
        goal: "建立城乡规划核心知识体系",
        tasks: [
          {
            name: "学习城市规划原理与中外城市建设史",
            hours: 5,
            scope: "城市规划基本原理、城市空间结构、中外城市建设发展脉络和典型模式",
            deliverable: "城市规划原理知识笔记和建设史时间线图",
          },
          {
            name: "理解国土空间规划体系与五级三类规划",
            hours: 4,
            scope: "国土空间规划五级三类四体系框架、多规合一、三区三线划定",
            deliverable: "国土空间规划体系思维导图",
          },
          {
            name: "梳理10个典型城市规划案例（雄安/深圳/上海）",
            hours: 6,
            scope: "选取雄安新区、深圳、上海等10个典型城市，分析规划理念/空间布局/实施成效",
            deliverable: "10个城市规划案例分析笔记（含规划图和关键指标）",
          },
        ],
        related_skills: ["城市与区域规划原理", "国土空间规划"],
        defaultDuration: "4周",
        projects: ["梳理10个典型城市规划案例并输出分析笔记", "绘制国土空间规划五级三类体系思维导图"],
        resources: ["《城市规划原理》（吴志强版）", "自然资源部国土空间规划专题 mohurd.gov.cn"],
      },
      {
        phase: "设计工具与表达",
        goal: "掌握规划设计的数字化工具和成果表达",
        tasks: [
          {
            name: "学习CAD总平面绘制与GIS空间分析基础",
            hours: 5,
            scope: "AutoCAD总平面制图规范、ArcGIS空间分析工具（缓冲区/叠加/网络分析）",
            deliverable: "CAD总平面练习图和GIS空间分析操作笔记",
          },
          {
            name: "学习SketchUp/PS/Lumion进行三维表现和效果图渲染",
            hours: 5,
            scope: "SketchUp三维建模、Photoshop后期处理、Lumion渲染在城市规划可视化中的应用",
            deliverable: "1套规划方案的三维表现和渲染效果图",
          },
          {
            name: "用ArcGIS完成一次城市人口/用地密度分析",
            hours: 6,
            scope: "ArcGIS中导入人口和用地数据，进行核密度分析、空间插值和专题图制作",
            deliverable: "1份城市人口/用地密度分析报告（含专题地图）",
          },
        ],
        related_skills: ["数字化规划工具", "规划设计与表达"],
        defaultDuration: "4周",
        projects: ["用ArcGIS完成1次城市用地密度分析", "完成1个居住小区总平面CAD绘制"],
        resources: ["ArcGIS Pro官方教程", "《城市规划CAD绘图方法》"],
      },
      {
        phase: "控规与城市设计",
        goal: "掌握详细规划与城市设计核心方法",
        tasks: [
          {
            name: "学习控制性详细规划编制办法与指标体系",
            hours: 4,
            scope: "控规编制流程、用地性质/容积率/建筑密度/绿地率等指标体系、图则绘制规范",
            deliverable: "控规指标体系知识笔记和图则模板",
          },
          {
            name: "完成1个街区级控规方案（含控规图则）",
            hours: 8,
            scope: "选取1个街区地块，完成用地布局、指标分配、控规图则绘制",
            deliverable: "1份街区级控规方案（含用地规划图和控规图则）",
          },
          {
            name: "完成1个公共空间/街道的城市设计方案",
            hours: 7,
            scope: "选取1个公共空间或街道，完成功能策划、空间设计、尺度分析和效果表现",
            deliverable: "1份城市设计方案文本（含总平面/效果图/节点设计）",
          },
        ],
        related_skills: ["规划设计与表达", "城市设计与公共空间", "规划法规与政策"],
        defaultDuration: "4周",
        projects: ["完成1个街区级控规方案（含控规图则）", "完成1个公共空间城市设计方案"],
        resources: ["《城市设计》", "《控制性详细规划》"],
      },
      {
        phase: "政策法规与实战",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合规划方案、规划图纸、政策分析与公众参与方案成完整项目",
            hours: 6,
            scope: "将前阶段产出的国土空间规划方案、控规图则、政策分析报告、公众参与方案整合为完整规划项目案例",
            deliverable: "1份规划项目案例文档（含方案、图纸、政策分析、公众参与方案）",
          },
          {
            name: "搭建作品集文档与规划案例展示",
            hours: 4,
            scope: "用Notion/语雀整理作品集页面，整理3-5个规划案例（含控规、城市设计、政策研究）形成可分享展示",
            deliverable: "1个可分享的作品集链接 + 1份3-5个规划案例展示文档",
          },
          {
            name: "模拟注册城乡规划师面试与能力自测",
            hours: 5,
            scope: "围绕规划原理、法规政策、设计讲解3个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["规划法规与政策", "城市经济与交通", "国土空间规划"],
        defaultDuration: "4周",
        projects: ["参与1个规划项目或竞赛全流程", "完成注册城乡规划师第1/2科备考笔记"],
        resources: ["《中华人民共和国城乡规划法》及解读", "注册城乡规划师考试官方教材"],
      },
    ],
  },
  {
    jobName: "农业/农艺师",
    requiredScores: {
      "作物栽培与育种": 4,
      "土壤与肥料": 4,
      "植物保护": 3,
      "智慧农业": 3,
      "农业经济": 2
    },
    skillRefs: [
      { name: "作物栽培与育种", targetLevel: 4 },
      { name: "土壤与肥料", targetLevel: 4 },
      { name: "植物保护", targetLevel: 3 },
      { name: "智慧农业", targetLevel: 3 },
      { name: "农业经济", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "农业基础",
        goal: "建立农学知识体系",
        tasks: [
          {
            name: "学习植物生理学和土壤学",
            hours: 5,
            scope: "植物水分代谢/光合作用/矿质营养/生长发育；土壤理化性质/养分/分类",
            deliverable: "整理植物生理学和土壤学知识图谱",
          },
          {
            name: "学习作物栽培学",
            hours: 4,
            scope: "主要作物（水稻/小麦/玉米等）的栽培技术、生育期管理、产量形成原理",
            deliverable: "作物栽培学知识笔记和主要作物栽培技术表",
          },
          {
            name: "了解常见病虫害",
            hours: 4,
            scope: "常见作物病害（真菌/细菌/病毒）和虫害的识别特征、发生规律和防治方法",
            deliverable: "常见病虫害识别手册（含症状图示和防治方案）",
          },
        ],
        related_skills: ["作物栽培与育种", "土壤与肥料"],
        defaultDuration: "4周",
        projects: ["整理植物生理学和土壤学知识图谱", "梳理常见病虫害识别手册"],
        resources: ["《作物栽培学》", "中国农业科学院 caas.cn"],
      },
      {
        phase: "技术与植保",
        goal: "掌握育种和植保技术",
        tasks: [
          {
            name: "参与1个田间试验并完成数据分析",
            hours: 7,
            scope: "设计田间试验方案（小区布置/对照/重复），记录数据并用统计方法分析",
            deliverable: "1份田间试验报告（含试验设计/数据/统计分析/结论）",
          },
          {
            name: "建立50种常见病虫害识别图鉴",
            hours: 6,
            scope: "收集50种常见病虫害图片，整理为危害症状/发生条件/防治方法图鉴",
            deliverable: "1套50种病虫害识别图鉴（含图片和防治方案）",
          },
          {
            name: "完成1份土壤样本检测和配方施肥方案",
            hours: 6,
            scope: "采集土壤样本，检测N/P/K/有机质/pH，根据检测结果制定配方施肥方案",
            deliverable: "1份土壤检测报告和配方施肥方案",
          },
        ],
        related_skills: ["作物栽培与育种", "植物保护", "土壤与肥料"],
        defaultDuration: "4周",
        projects: ["参与1个田间试验并完成数据分析", "建立50种常见病虫害识别图鉴"],
        resources: ["《植物保护学》", "全国农技推广中心 natesc.org.cn"],
      },
      {
        phase: "智慧农业",
        goal: "掌握现代农业技术",
        tasks: [
          {
            name: "学习无人机和物联网在农业中的应用",
            hours: 4,
            scope: "农业植保无人机作业原理、物联网传感器（土壤温湿度/气象/虫情）部署和数据采集",
            deliverable: "智慧农业技术综述笔记",
          },
          {
            name: "用遥感数据完成1块农田长势分析",
            hours: 6,
            scope: "获取卫星遥感影像（如Sentinel-2），计算NDVI等植被指数，分析农田长势分布",
            deliverable: "1份农田长势遥感分析报告（含NDVI专题图）",
          },
          {
            name: "设计1个简易温室物联网监测方案",
            hours: 7,
            scope: "温室环境参数（温度/湿度/光照/CO2）传感器选型、数据采集传输方案、监控平台",
            deliverable: "1份温室物联网监测系统设计方案（含硬件清单和系统架构）",
          },
        ],
        related_skills: ["智慧农业"],
        defaultDuration: "3周",
        projects: ["用遥感数据完成1块农田长势分析", "设计1个温室物联网监测方案"],
        resources: ["大疆农业无人机资料 dji.com", "农业物联网平台教程"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合栽培方案、田间试验记录、病虫害防治方案与农经分析成完整项目",
            hours: 5,
            scope: "将前阶段产出的作物栽培方案、田间试验记录、病虫害防治方案、农业经济分析整合为完整农艺项目案例",
            deliverable: "1份农艺项目案例文档（含栽培方案、田间试验、病虫害防治、农经分析）",
          },
          {
            name: "撰写实习报告并完善LinkedIn作品集",
            hours: 3,
            scope: "整理农场/农企实习经历为实习报告，完善LinkedIn个人主页展示农业项目经历",
            deliverable: "1份实习报告 + 1个LinkedIn主页链接",
          },
          {
            name: "农艺师面试与能力自测",
            hours: 4,
            scope: "围绕栽培技术、病虫害识别、农业经济分析3个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["农业经济", "作物栽培与育种"],
        defaultDuration: "4周",
        projects: ["在农场/农企实习并输出实习报告", "分析1个农业品牌产业链和盈利模式"],
        resources: ["农艺师认证考试资料", "中国农业农村部 moa.gov.cn"],
      },
    ],
  },
  {
    jobName: "兽医/动物医学",
    requiredScores: {
      "动物解剖与生理": 4,
      "临床诊断": 4,
      "外科手术": 3,
      "药理与疫苗": 3,
      "公共卫生": 2
    },
    skillRefs: [
      { name: "动物解剖与生理", targetLevel: 4 },
      { name: "临床诊断", targetLevel: 4 },
      { name: "外科手术", targetLevel: 3 },
      { name: "药理与疫苗", targetLevel: 3 },
      { name: "公共卫生", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "基础医学",
        goal: "建立动物医学知识框架",
        tasks: [
          {
            name: "学习动物解剖和生理",
            hours: 5,
            scope: "动物（犬/猫/牛/马等）系统解剖结构、器官生理功能、各系统协调机制",
            deliverable: "动物解剖生理知识图谱和系统结构图",
          },
          {
            name: "学习病理学和药理学",
            hours: 4,
            scope: "基本病理过程（炎症/退行性变/肿瘤）、兽药分类/作用机理/用药原则",
            deliverable: "病理学和药理学知识笔记",
          },
          {
            name: "了解常见动物疾病",
            hours: 4,
            scope: "犬猫常见传染病/内科病/寄生虫病，经济动物常见疾病",
            deliverable: "常见动物疾病清单（含病因/症状/治疗原则）",
          },
        ],
        related_skills: ["动物解剖与生理"],
        defaultDuration: "4周",
        projects: ["整理动物解剖和生理知识图谱", "梳理常见动物疾病清单"],
        resources: ["《动物解剖学》", "中国兽医协会 cvma.org.cn"],
      },
      {
        phase: "临床技能",
        goal: "掌握诊断和治疗能力",
        tasks: [
          {
            name: "学习影像诊断（X光/B超）",
            hours: 4,
            scope: "X光投照技术/正常影像解读/异常征象识别；B超探头操作/切面解读/常见病变",
            deliverable: "影像诊断学习笔记和正常影像图谱",
          },
          {
            name: "完成50个病例的影像诊断读片练习",
            hours: 6,
            scope: "50个真实病例的X光/B超影像，练习识别骨折/异物/积液/肿块等异常",
            deliverable: "50个病例读片记录及诊断结论",
          },
          {
            name: "练习外科手术基础",
            hours: 6,
            scope: "无菌术/麻醉/缝合/止血等基础操作，常见外科手术（绝育/剖腹产等）流程",
            deliverable: "外科手术基础操作考核记录和手术流程笔记",
          },
        ],
        related_skills: ["临床诊断", "外科手术"],
        defaultDuration: "4周",
        projects: ["完成50个病例影像诊断读片练习", "练习外科手术基础操作"],
        resources: ["《兽医影像诊断学》", "《兽医外科学》"],
      },
      {
        phase: "药理与公共卫生",
        goal: "掌握药理和公共卫生知识",
        tasks: [
          {
            name: "设计1份宠物基础免疫接种时间表",
            hours: 5,
            scope: "犬猫核心疫苗和非核心疫苗种类、接种时间、加强免疫、抗体检测",
            deliverable: "1份宠物免疫接种时间表（含犬猫分龄接种方案）",
          },
          {
            name: "整理常见兽药用法和禁忌清单",
            hours: 5,
            scope: "抗生素/抗寄生虫/消炎/心血管等常用兽药的适应症/剂量/配伍禁忌",
            deliverable: "常见兽药用法禁忌速查手册",
          },
          {
            name: "完成1份人兽共患病防控案例分析",
            hours: 6,
            scope: "选取狂犬病/布病/弓形虫等人兽共患病，分析传播途径/防控措施/公共卫生意义",
            deliverable: "1份人兽共患病防控案例分析报告",
          },
        ],
        related_skills: ["药理与疫苗", "公共卫生"],
        defaultDuration: "3周",
        projects: ["设计1份宠物免疫接种时间表", "完成1份人兽共患病防控案例分析"],
        resources: ["《兽医药理学》", "中国动物疫病预防控制中心 cadcc.org.cn"],
      },
      {
        phase: "认证与就业",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合病例记录、诊断报告、手术视频与药理方案成完整临床案例",
            hours: 6,
            scope: "将前阶段产出的临床病例记录、诊断报告、手术视频片段、药理治疗方案整合为完整临床案例档案",
            deliverable: "1份兽医临床案例档案（含病例、诊断、手术、药理方案）",
          },
          {
            name: "搭建临床实习档案袋",
            hours: 4,
            scope: "整理宠物医院/牧场实习经历的5-8个典型病例，按SOAP格式（主观/客观/评估/计划）建立临床实习档案袋",
            deliverable: "1份临床实习档案袋（含5-8个SOAP病例记录）",
          },
          {
            name: "执业兽医师模拟面试与能力自测",
            hours: 5,
            scope: "围绕病例分析、临床操作、解剖药理3个维度，自测10道问答题并完成1次病例讲解录音复盘",
            deliverable: "10道题回答记录 + 1次病例讲解录音 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["临床诊断", "外科手术"],
        defaultDuration: "5周",
        projects: ["备考执业兽医师", "在宠物医院/牧场实习并选择专科方向"],
        resources: ["执业兽医资格考试官网", "《兽医临床诊断学》"],
      },
    ],
  },
  {
    jobName: "社会工作者/社工",
    requiredScores: {
      "社会工作方法": 4,
      "人类行为与社会环境": 4,
      "社会政策与法规": 3,
      "项目管理": 3,
      "心理干预": 2
    },
    skillRefs: [
      { name: "社会工作方法", targetLevel: 4 },
      { name: "人类行为与社会环境", targetLevel: 4 },
      { name: "社会政策与法规", targetLevel: 3 },
      { name: "项目管理", targetLevel: 3, gapOverride: "NGO和社区项目运营，需设计公益项目" },
      { name: "心理干预", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "理论基础",
        goal: "建立社工知识体系",
        tasks: [
          {
            name: "学习社会工作导论",
            hours: 5,
            scope: "社会工作价值观/伦理/三大方法（个案/小组/社区）/社会工作理论",
            deliverable: "社会工作导论知识图谱",
          },
          {
            name: "学习人类行为与社会环境",
            hours: 4,
            scope: "生命周期各阶段心理社会发展、家庭/群体/社区环境对人类行为的影响",
            deliverable: "人类行为与社会环境知识笔记",
          },
          {
            name: "了解社会政策法规体系",
            hours: 4,
            scope: "社会救助/儿童福利/老年人权益/残疾人保障等领域政策法规",
            deliverable: "社会政策法规体系清单",
          },
        ],
        related_skills: ["社会工作方法", "人类行为与社会环境"],
        defaultDuration: "4周",
        projects: ["整理社会工作导论知识图谱", "梳理社会政策法规体系清单"],
        resources: ["《社会工作导论》", "中国社会工作联合会 cnsw.org"],
      },
      {
        phase: "实务训练",
        goal: "掌握三大工作方法",
        tasks: [
          {
            name: "练习个案管理和小组工作",
            hours: 5,
            scope: "个案管理流程（接案-预估-计划-介入-评估-结案）、小组工作阶段和技巧",
            deliverable: "个案管理和小组工作流程笔记",
          },
          {
            name: "完成10个个案模拟并撰写记录",
            hours: 6,
            scope: "模拟不同类型服务对象（老人/儿童/困境群体），练习预估和介入，撰写个案记录",
            deliverable: "10份个案模拟记录（含预估/计划/介入/评估）",
          },
          {
            name: "设计并组织1次小组工作活动",
            hours: 7,
            scope: "设计小组活动方案（主题/目标/环节/物料），实际组织并评估效果",
            deliverable: "1份小组工作活动方案和活动总结报告",
          },
        ],
        related_skills: ["社会工作方法"],
        defaultDuration: "4周",
        projects: ["完成10个个案模拟并撰写记录", "设计并组织1次小组工作活动"],
        resources: ["《个案工作》", "《小组工作》"],
      },
      {
        phase: "政策与项目",
        goal: "掌握政策应用和项目管理",
        tasks: [
          {
            name: "整理1份社会政策法规应用手册",
            hours: 5,
            scope: "将救助/福利/保护等政策法规整理为实操手册，含申请条件/流程/常见问题",
            deliverable: "1份社会政策法规应用手册",
          },
          {
            name: "设计1个完整的社区或公益项目方案",
            hours: 8,
            scope: "从需求调研到方案设计，包含项目背景/目标/活动/预算/评估指标的完整方案",
            deliverable: "1份社区/公益项目方案书（含逻辑框架和预算表）",
          },
          {
            name: "完成1个项目预算和评估指标设计",
            hours: 5,
            scope: "项目预算编制（人力/物资/运营）和效果评估指标体系（产出/效果/影响）设计",
            deliverable: "1份项目预算表和评估指标体系",
          },
        ],
        related_skills: ["社会政策与法规", "项目管理"],
        defaultDuration: "3周",
        projects: ["设计1个完整社区/公益项目方案", "完成1个项目预算和评估指标设计"],
        resources: ["《社会政策概论》", "中国发展简报 ngocn.net"],
      },
      {
        phase: "认证与就业",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合个案记录、小组方案、社区评估与政策分析成完整社工项目",
            hours: 5,
            scope: "将前阶段产出的个案工作记录、小组工作方案、社区评估报告、政策分析整合为完整社工项目案例",
            deliverable: "1份社工项目案例文档（含个案、小组、社区评估、政策分析）",
          },
          {
            name: "搭建实习档案与LinkedIn作品集",
            hours: 3,
            scope: "整理NGO/社区实习经历的3-5个典型个案与小组工作档案，完善LinkedIn个人主页展示社工项目经历",
            deliverable: "1份实习档案 + 1个LinkedIn主页链接",
          },
          {
            name: "社会工作者面试与能力自测",
            hours: 4,
            scope: "围绕个案分析、情景模拟、政策法规3个维度，自测10道问答题并完成1次个案访谈角色扮演录音复盘",
            deliverable: "10道题回答记录 + 1次角色扮演录音 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["心理干预", "社会工作方法"],
        defaultDuration: "5周",
        projects: ["完成10次倾听和共情练习", "在NGO/社区实习并输出报告"],
        resources: ["社会工作者职业水平考试官网", "《心理咨询与治疗》"],
      },
    ],
  },
  {
    jobName: "影视/导演/编导",
    requiredScores: {
      "视听语言": 4,
      "剪辑与后期": 4,
      "剧本与叙事": 3,
      "摄影与灯光": 3,
      "制片管理": 2
    },
    skillRefs: [
      { name: "视听语言", targetLevel: 4 },
      { name: "剪辑与后期", targetLevel: 4 },
      { name: "剧本与叙事", targetLevel: 3 },
      { name: "摄影与灯光", targetLevel: 3 },
      { name: "制片管理", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "视听基础",
        goal: "建立影视语言能力",
        tasks: [
          {
            name: "学习视听语言和蒙太奇理论",
            hours: 5,
            scope: "镜头语言（景别/角度/运动）、场面调度、蒙太奇类型（叙事/表现/理性）",
            deliverable: "视听语言知识笔记和镜头分析图集",
          },
          {
            name: "拉片20部经典影片并输出分析报告",
            hours: 8,
            scope: "逐镜头分析20部经典影片的视听语言/叙事结构/主题表达",
            deliverable: "20部影片拉片分析报告（含时间码和截图）",
          },
          {
            name: "学习剧本写作基础",
            hours: 4,
            scope: "三幕式结构、人物塑造、对白写作、场景设计",
            deliverable: "1个短剧本写作练习和剧本结构笔记",
          },
        ],
        related_skills: ["视听语言", "剧本与叙事"],
        defaultDuration: "4周",
        projects: ["拉片20部经典影片并输出分析报告", "完成1个短剧本写作练习"],
        resources: ["《电影艺术：形式与风格》", "豆瓣电影 movie.douban.com"],
      },
      {
        phase: "技术工具",
        goal: "掌握后期和拍摄技能",
        tasks: [
          {
            name: "学习Premiere/DaVinci Resolve",
            hours: 5,
            scope: "Premiere Pro时间线编辑/多机位/音频；DaVinci Resolve剪辑/调色/ Fairlight音频",
            deliverable: "2款软件的基础操作练习项目文件",
          },
          {
            name: "用DaVinci完成5个剪辑练习",
            hours: 6,
            scope: "5个不同类型剪辑练习（对话/动作/Vlog/纪录片/短片），练习节奏/转场/调色",
            deliverable: "5个剪辑练习成片和调色预设",
          },
          {
            name: "实拍3个短片",
            hours: 8,
            scope: "从前期策划到拍摄到后期，完成3个1-3分钟短片（含1个无声/1个有声/1个叙事）",
            deliverable: "3个短片成片和制作日志",
          },
        ],
        related_skills: ["剪辑与后期", "摄影与灯光"],
        defaultDuration: "4周",
        projects: ["用DaVinci完成5个剪辑练习", "实拍3个短片"],
        resources: ["DaVinci Resolve官方教程 blackmagicdesign.com", "B站影视教程"],
      },
      {
        phase: "剧本与摄影",
        goal: "掌握叙事和摄影能力",
        tasks: [
          {
            name: "写3个5分钟短片剧本",
            hours: 7,
            scope: "3个不同题材（剧情/喜剧/悬疑）的5分钟短片剧本，含完整三幕结构和人物弧光",
            deliverable: "3个短片剧本（标准格式）",
          },
          {
            name: "将1个剧本发展为完整分镜脚本",
            hours: 6,
            scope: "将选定剧本拆分为镜头，绘制分镜图/标注景别/运镜/时长/音效",
            deliverable: "1份完整分镜脚本（含分镜图和技术标注）",
          },
          {
            name: "完成5组不同场景的实拍练习",
            hours: 8,
            scope: "5种不同场景（室内日/室内夜/室外日/室外夜/运动）的拍摄，练习曝光/构图/运镜",
            deliverable: "5组实拍素材和拍摄笔记",
          },
        ],
        related_skills: ["剧本与叙事", "摄影与灯光"],
        defaultDuration: "3周",
        projects: ["写3个5分钟短片剧本", "将1个剧本发展为完整分镜脚本"],
        resources: ["《故事》罗伯特·麦基", "《电影摄影艺术》"],
      },
      {
        phase: "作品创作",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合短片成片、剧本、分镜稿与剪辑工程成完整作品集",
            hours: 7,
            scope: "将前阶段产出的短片成片、剧本、分镜稿、Premiere/DaVinci剪辑工程文件整合为完整影视作品档案",
            deliverable: "1份影视作品集（含成片、剧本、分镜稿、剪辑工程文件）",
          },
          {
            name: "搭建新片场/B站作品集展示并准备影展投稿",
            hours: 4,
            scope: "在新片场、B站上传短片作品，整理1份作品集链接，并按FIRST青年电影展等影展投稿规范准备材料",
            deliverable: "新片场/B站作品链接 + 1份影展投稿材料包",
          },
          {
            name: "影视编导面试与命题创作能力自测",
            hours: 6,
            scope: "围绕作品讲解、视听分析、命题创作3个维度，自测10道问答题并完成1次命题短片构思录音复盘",
            deliverable: "10道题回答记录 + 1次命题创作构思文档 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["制片管理", "视听语言", "剪辑与后期"],
        defaultDuration: "5周",
        projects: ["从剧本到成片完成1个短片", "整理作品集并参加影展"],
        resources: ["新片场社区 xpc.com", "FIRST青年电影展 firstfilm.org.cn"],
      },
    ],
  },
  {
    jobName: "音乐/表演艺术",
    requiredScores: {
      "乐理与视唱": 4,
      "演奏/演唱技能": 4,
      "作曲与编曲": 3,
      "音乐制作软件": 3,
      "音乐商业": 2
    },
    skillRefs: [
      { name: "乐理与视唱", targetLevel: 4 },
      { name: "演奏/演唱技能", targetLevel: 4 },
      { name: "作曲与编曲", targetLevel: 3 },
      { name: "音乐制作软件", targetLevel: 3 },
      { name: "音乐商业", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "理论与基础",
        goal: "建立音乐理论框架",
        tasks: [
          {
            name: "学习乐理和和声学",
            hours: 5,
            scope: "音程/音阶/和弦/调式调性；和声进行/四部和声/终止式/转调",
            deliverable: "乐理与和声学知识图谱及练习题",
          },
          {
            name: "每天视唱练耳30分钟",
            hours: 5,
            scope: "音程/和弦/旋律听辨，节奏模仿，视唱练习（固定调/首调）",
            deliverable: "视唱练耳练习记录（持续4周）",
          },
          {
            name: "学习1种制作软件（Logic Pro/Ableton Live）",
            hours: 5,
            scope: "Logic Pro或Ableton Live界面操作/MIDI编辑/音频录制/混音基础",
            deliverable: "软件操作笔记和1个基础练习项目",
          },
        ],
        related_skills: ["乐理与视唱"],
        defaultDuration: "4周",
        projects: ["整理乐理和和声学知识图谱", "学习1种制作软件并完成基础操作"],
        resources: ["《基本乐理教程》", "Logic Pro官方教程 apple.com"],
      },
      {
        phase: "技能精进",
        goal: "提升演奏/演唱和创作能力",
        tasks: [
          {
            name: "每天2小时专项练习",
            hours: 6,
            scope: "音阶/琶音/练习曲/曲目分段练习，针对技术难点反复打磨",
            deliverable: "练习日志（含每日练习内容和难点突破记录）",
          },
          {
            name: "准备5首完整曲目并录制视频",
            hours: 8,
            scope: "5首不同风格曲目的完整排练和录制，注重音乐表现和技术完成度",
            deliverable: "5首曲目演奏/演唱视频",
          },
          {
            name: "学习编曲和MIDI制作",
            hours: 5,
            scope: "编曲思路（主旋律/和声/低音/节奏层）、MIDI音符编辑/音色选择/力度控制",
            deliverable: "1首编曲和MIDI制作练习作品",
          },
        ],
        related_skills: ["演奏/演唱技能", "作曲与编曲"],
        defaultDuration: "4周",
        projects: ["准备5首完整曲目并录制视频", "完成1首编曲和MIDI制作练习"],
        resources: ["《流行音乐编曲教程》", "B站音乐制作教程"],
      },
      {
        phase: "制作与创作",
        goal: "掌握音乐制作和原创作品",
        tasks: [
          {
            name: "完成3首原创作品编曲",
            hours: 8,
            scope: "3首原创作品从旋律到完整编曲，含和声/节奏/配器/层次设计",
            deliverable: "3首原创作品编曲工程文件和音频导出",
          },
          {
            name: "为1首作品做完整MIDI制作和混音",
            hours: 7,
            scope: "MIDI音轨制作（鼓/贝斯/和声/旋律）、EQ/压缩/混响/声像等混音处理",
            deliverable: "1首完整MIDI制作和混音作品",
          },
          {
            name: "搭建家庭录音棚并完成1次录音",
            hours: 6,
            scope: "声学处理/设备选型（麦克风/声卡/监听）/录音软件设置/实际录制人声或乐器",
            deliverable: "1份家庭录音棚搭建方案和1次录音作品",
          },
        ],
        related_skills: ["作曲与编曲", "音乐制作软件"],
        defaultDuration: "3周",
        projects: ["完成3首原创作品编曲", "搭建家庭录音棚并完成1次录音"],
        resources: ["《混音指南》", "Ableton Live官方学习资源"],
      },
      {
        phase: "作品与舞台",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合演奏/演唱录音、原创Demo、编曲工程与表演视频成完整作品集",
            hours: 6,
            scope: "将前阶段产出的演奏/演唱录音、原创作品Demo、Ableton/Logic编曲工程、表演视频整合为完整音乐作品档案",
            deliverable: "1份音乐作品集（含录音、Demo、编曲工程、表演视频）",
          },
          {
            name: "入驻网易云/QQ音乐人并搭建B站/抖音展示",
            hours: 4,
            scope: "完成网易云音乐人/QQ音乐人入驻，上传5首作品Demo，并在B站/抖音发布1-2个表演视频形成多平台展示",
            deliverable: "网易云/QQ音乐人主页链接 + B站/抖音作品链接",
          },
          {
            name: "音乐面试与能力自测",
            hours: 5,
            scope: "围绕视唱练耳、作品讲解、即兴演奏/演唱、乐理4个维度，自测10道题并完成1次即兴录音复盘",
            deliverable: "10道题回答记录 + 1次即兴录音 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["音乐商业", "演奏/演唱技能"],
        defaultDuration: "5周",
        projects: ["录制5首作品Demo", "将1首原创作品发行到网易云/QQ音乐"],
        resources: ["网易云音乐人入驻音乐.163.com", "QQ音乐开放平台"],
      },
    ],
  },
  {
    jobName: "电商运营",
    requiredScores: {
      "选品与供应链": 4,
      "流量获取": 4,
      "数据分析": 4,
      "视觉与文案": 3,
      "直播电商": 2
    },
    skillRefs: [
      { name: "选品与供应链", targetLevel: 4 },
      { name: "流量获取", targetLevel: 4 },
      { name: "数据分析", targetLevel: 4, gapOverride: "用数据驱动运营决策，需学习ROI/漏斗分析" },
      { name: "视觉与文案", targetLevel: 3 },
      { name: "直播电商", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "电商认知",
        goal: "了解电商全貌和核心逻辑",
        tasks: [
          {
            name: "阅读《电商运营》",
            hours: 4,
            scope: "电商运营全貌：选品/流量/转化/客单/复购全链路，平台规则和运营思路",
            deliverable: "读书笔记，提炼核心运营方法论",
          },
          {
            name: "分析5个成功店铺的运营策略",
            hours: 5,
            scope: "选取5个不同类目成功店铺，分析选品/定价/流量/视觉/客服策略",
            deliverable: "5个店铺运营策略分析报告",
          },
          {
            name: "注册1个店铺实操",
            hours: 5,
            scope: "在淘宝/拼多多/抖音注册店铺，完成基础设置/类目选择/商品上架",
            deliverable: "1个已上线店铺（含至少3个上架商品）",
          },
        ],
        related_skills: ["选品与供应链"],
        defaultDuration: "3周",
        projects: ["分析5个成功店铺运营策略并输出报告", "注册1个店铺并完成基础设置"],
        resources: ["《电商运营》", "派代电商学院 paidai.com"],
      },
      {
        phase: "运营实战",
        goal: "掌握核心运营技能",
        tasks: [
          {
            name: "学习选品方法论并分析20个爆款",
            hours: 6,
            scope: "选品方法论（需求分析/竞品分析/利润测算），分析20个爆款的成功要素",
            deliverable: "20个爆款分析报告和选品方法论笔记",
          },
          {
            name: "学习直通车/推荐算法",
            hours: 5,
            scope: "直通车关键词出价/质量分/创意图；推荐算法（人群标签/兴趣分发）原理",
            deliverable: "直通车和推荐算法知识笔记",
          },
          {
            name: "实操1个店铺的直通车投放",
            hours: 7,
            scope: "在真实店铺中搭建直通车计划，设置关键词/出价/创意/人群，优化ROI",
            deliverable: "1份直通车投放数据和优化报告",
          },
        ],
        related_skills: ["选品与供应链", "流量获取"],
        defaultDuration: "4周",
        projects: ["分析20个爆款并输出选品报告", "实操1个店铺直通车投放"],
        resources: ["生意参谋数据分析工具", "万堂书院直通车教程"],
      },
      {
        phase: "数据与视觉",
        goal: "掌握数据驱动和视觉文案能力",
        tasks: [
          {
            name: "学习ROI计算、漏斗分析、AB测试",
            hours: 5,
            scope: "电商ROI/ROAS计算，流量漏斗（曝光-点击-转化-复购），AB测试设计和显著性判断",
            deliverable: "数据分析方法论笔记和AB测试案例",
          },
          {
            name: "为5个商品设计详情页并撰写文案",
            hours: 7,
            scope: "详情页结构（主图/卖点/场景/参数/评价）、文案撰写、视觉排版",
            deliverable: "5个商品详情页设计和文案",
          },
          {
            name: "为1个店铺搭建完整数据看板",
            hours: 6,
            scope: "用生意参谋/Excel搭建店铺数据看板，监控流量/转化/客单/ROI等核心指标",
            deliverable: "1套店铺数据看板（含核心指标和趋势图）",
          },
        ],
        related_skills: ["数据分析", "视觉与文案"],
        defaultDuration: "3周",
        projects: ["为5个商品设计详情页并撰写文案", "为1个店铺搭建完整数据看板"],
        resources: ["《数据化运营》", "创客贴设计工具 chuangkit.com"],
      },
      {
        phase: "数据与增长",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合店铺运营数据、选品分析、直播复盘与增长方案成完整运营案例",
            hours: 5,
            scope: "将前阶段产出的店铺运营数据、选品分析报告、直播复盘、增长方案整合为完整电商运营案例",
            deliverable: "1份电商运营案例文档（含运营数据、选品、直播复盘、增长方案）",
          },
          {
            name: "搭建店铺链接与运营案例文档展示",
            hours: 3,
            scope: "整理1个可分享店铺链接，并用Notion/语雀整理3-5个运营case（含GMV数据、增长动作、复盘结论）形成案例库",
            deliverable: "1个店铺链接 + 1份3-5个运营case文档",
          },
          {
            name: "电商运营面试与能力自测",
            hours: 4,
            scope: "围绕运营case讲解、数据分析、选品逻辑、直播话术4个维度，自测10道题并完成1次直播话术演练录音复盘",
            deliverable: "10道题回答记录 + 1次直播话术演练录音 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["直播电商", "数据分析", "流量获取"],
        defaultDuration: "5周",
        projects: ["完成1份店铺运营诊断报告", "策划并执行1场直播带货"],
        resources: ["抖音电商学院", "淘宝直播运营指南"],
      },
    ],
  },
  {
    jobName: "服装/纺织设计师",
    requiredScores: {
      "服装设计": 4,
      "打版与立体裁剪": 4,
      "面料与纺织": 3,
      "数字化设计": 3,
      "品牌与营销": 2
    },
    skillRefs: [
      { name: "服装设计", targetLevel: 4 },
      { name: "打版与立体裁剪", targetLevel: 4 },
      { name: "面料与纺织", targetLevel: 3 },
      { name: "数字化设计", targetLevel: 3, gapOverride: "CAD/Illustrator/CLO 3D，需掌握虚拟试衣" },
      { name: "品牌与营销", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "设计基础",
        goal: "建立服装设计能力",
        tasks: [
          {
            name: "学习设计原理和色彩理论",
            hours: 5,
            scope: "服装设计构成原理（点/线/面/体）、色彩三要素、色彩搭配方案、色彩心理",
            deliverable: "设计原理和色彩理论笔记及配色练习",
          },
          {
            name: "学习面料知识",
            hours: 4,
            scope: "面料分类（天然/化纤/混纺）、面料性能（垂坠/弹性/透气）、面料适用场景",
            deliverable: "面料知识手册（含面料样本和特性说明）",
          },
          {
            name: "完成5个设计草图",
            hours: 6,
            scope: "5个不同风格的服装设计草图，练习人体比例/服装轮廓/细节表现",
            deliverable: "5张设计草图（含正面/背面/细节图）",
          },
        ],
        related_skills: ["服装设计", "面料与纺织"],
        defaultDuration: "4周",
        projects: ["完成5个设计草图", "整理面料知识手册"],
        resources: ["《服装设计基础》", "穿针引线服装论坛 eeff.net"],
      },
      {
        phase: "制版与工艺",
        goal: "掌握打版和制作技能",
        tasks: [
          {
            name: "学习平面打版",
            hours: 5,
            scope: "原型版制作、省道转移、领型/袖型变化、放码推档",
            deliverable: "平面打版笔记和原型版样",
          },
          {
            name: "做10件样衣制作",
            hours: 8,
            scope: "从打版到裁剪到缝制，完成10件不同类型样衣（上装/下装/连衣裙等）",
            deliverable: "10件样衣实物和制作记录",
          },
          {
            name: "学习立体裁剪",
            hours: 5,
            scope: "立裁基础（人台标记/布料准备）、基本款立裁、褶皱/垂坠造型",
            deliverable: "立体裁裁剪练习作品和操作笔记",
          },
        ],
        related_skills: ["打版与立体裁剪"],
        defaultDuration: "4周",
        projects: ["做10件样衣制作", "完成1套立体裁剪练习"],
        resources: ["《服装打版技术》", "《立体裁剪》"],
      },
      {
        phase: "数字化设计",
        goal: "掌握数字化设计工具",
        tasks: [
          {
            name: "学习服装CAD和CLO 3D",
            hours: 5,
            scope: "服装CAD打版/排料；CLO 3D虚拟试衣/面料模拟/走秀动画",
            deliverable: "CAD和CLO 3D操作笔记",
          },
          {
            name: "用CLO 3D完成3套虚拟试衣",
            hours: 7,
            scope: "在CLO 3D中完成3套服装的虚拟试衣，含面料设置/版型调整/效果渲染",
            deliverable: "3套CLO 3D虚拟试衣工程和渲染图",
          },
          {
            name: "用Illustrator完成5张款式图",
            hours: 6,
            scope: "用Illustrator绘制5张服装款式图（平涂/线稿/色彩），含正面/背面/细节",
            deliverable: "5张Illustrator款式图",
          },
        ],
        related_skills: ["数字化设计"],
        defaultDuration: "3周",
        projects: ["用CLO 3D完成3套虚拟试衣", "用Illustrator完成5张款式图"],
        resources: ["CLO 3D官方教程 clo3d.com", "Adobe Illustrator教程"],
      },
      {
        phase: "作品集",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合设计系列、Lookbook、打版图与面料样板成完整作品集",
            hours: 7,
            scope: "将前阶段产出的服装设计系列、Lookbook、打版图、面料样板整合为完整服装设计项目档案",
            deliverable: "1份服装设计作品集（含设计系列、Lookbook、打版图、面料样板）",
          },
          {
            name: "搭建Behance/站酷作品集与Lookbook展示",
            hours: 4,
            scope: "在Behance、站酷上传1个完整系列设计作品，整理电子版Lookbook形成可分享作品集链接",
            deliverable: "Behance/站酷作品链接 + 1份电子版Lookbook",
          },
          {
            name: "服装设计师面试与命题设计能力自测",
            hours: 6,
            scope: "围绕设计讲解、命题设计、面料工艺3个维度，自测10道问答题并完成1次命题设计构思录音复盘",
            deliverable: "10道题回答记录 + 1次命题设计构思文档 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["品牌与营销", "服装设计"],
        defaultDuration: "5周",
        projects: ["完成1个完整系列设计并拍摄Lookbook", "为个人品牌做定位和营销方案"],
        resources: ["Vogue服装资讯 vogue.com.cn", "《服装品牌策划》"],
      },
    ],
  },
  {
    jobName: "地质/矿业工程师",
    requiredScores: {
      "地质学基础": 4,
      "工程地质勘察": 4,
      "矿产资源评估": 3,
      "GIS与遥感": 3,
      "矿业经济": 2
    },
    skillRefs: [
      { name: "地质学基础", targetLevel: 4 },
      { name: "工程地质勘察", targetLevel: 4 },
      { name: "矿产资源评估", targetLevel: 3 },
      { name: "GIS与遥感", targetLevel: 3, gapOverride: "数字化勘察工具，需掌握ArcGIS" },
      { name: "矿业经济", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "地质基础",
        goal: "建立地质学知识框架",
        tasks: [
          {
            name: "学习矿物岩石学",
            hours: 5,
            scope: "矿物形态/物理性质/化学成分、岩浆岩/沉积岩/变质岩分类和鉴定",
            deliverable: "矿物岩石学知识图谱和鉴定笔记",
          },
          {
            name: "学习构造地质学",
            hours: 4,
            scope: "地质构造（褶皱/断裂/节理）、构造应力场、地质图读图",
            deliverable: "构造地质学笔记和地质图读图练习",
          },
          {
            name: "野外踏勘3次并整理标本",
            hours: 8,
            scope: "3次野外地质踏勘，练习罗盘使用/产状测量/露头描述/标本采集",
            deliverable: "3份野外踏勘报告和岩石标本集",
          },
        ],
        related_skills: ["地质学基础"],
        defaultDuration: "4周",
        projects: ["野外踏勘3次并整理标本", "整理矿物岩石学知识图谱"],
        resources: ["《矿物学》", "中国地质调查局 cgs.gov.cn"],
      },
      {
        phase: "勘察与应用",
        goal: "掌握勘察技能和规范",
        tasks: [
          {
            name: "学习工程勘察规范（GB 50021）",
            hours: 5,
            scope: "《岩土工程勘察规范》GB 50021核心条款，勘察分级/方法/评价要求",
            deliverable: "规范要点笔记和条款摘录",
          },
          {
            name: "学习GIS地质制图",
            hours: 5,
            scope: "ArcGIS在地质制图中的应用，地质图数字化/属性表/拓扑/出图",
            deliverable: "GIS地质制图操作笔记和1份地质图练习",
          },
          {
            name: "参与1个野外勘察项目",
            hours: 8,
            scope: "参与实际工程勘察项目，了解钻探/原位测试/取样/室内试验/报告编制",
            deliverable: "1份勘察项目参与报告",
          },
        ],
        related_skills: ["工程地质勘察", "GIS与遥感"],
        defaultDuration: "4周",
        projects: ["参与1个野外勘察项目", "用GIS完成1份地质制图"],
        resources: ["《岩土工程勘察规范》GB 50021", "ArcGIS官方文档"],
      },
      {
        phase: "矿产资源评估",
        goal: "掌握矿床学和储量估算方法",
        tasks: [
          {
            name: "完成1个矿床案例分析",
            hours: 6,
            scope: "选取1个典型矿床，分析矿体形态/产状/规模/品位/成因类型和开采条件",
            deliverable: "1份矿床案例分析报告",
          },
          {
            name: "用DIMINE/Surpac软件估算1个矿体储量",
            hours: 7,
            scope: "DIMINE或Surpac软件操作，建立矿体模型/品位块段模型/储量估算",
            deliverable: "1份矿体储量估算报告（含3D模型和储量计算表）",
          },
          {
            name: "整理矿产资源评估报告",
            hours: 6,
            scope: "整合矿床分析/储量估算/经济评价，编写完整评估报告",
            deliverable: "1份矿产资源评估报告",
          },
        ],
        related_skills: ["矿产资源评估"],
        defaultDuration: "3周",
        projects: ["完成1个矿床案例分析", "用DIMINE/Surpac估算1个矿体储量"],
        resources: ["DIMINE软件教程", "《矿床学》"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合地质勘察报告、矿床评估、GIS地图与经济分析成完整项目",
            hours: 6,
            scope: "将前阶段产出的地质勘察报告、矿床储量评估、GIS地图、矿业经济分析整合为完整地质矿业项目案例",
            deliverable: "1份地质矿业项目案例文档（含勘察报告、矿床评估、GIS地图、经济分析）",
          },
          {
            name: "整理勘察报告作品集并完善LinkedIn展示",
            hours: 3,
            scope: "整理3-5个地质勘察/矿床评估报告脱敏版本形成作品集，完善LinkedIn个人主页展示项目经历",
            deliverable: "1份勘察报告作品集 + 1个LinkedIn主页链接",
          },
          {
            name: "地质矿业工程师面试与能力自测",
            hours: 5,
            scope: "围绕地质分析、勘察规范、矿业经济3个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["矿业经济", "工程地质勘察"],
        defaultDuration: "4周",
        projects: ["在矿业/勘察单位实习并输出报告", "分析1个矿产品市场行情"],
        resources: ["注册岩土工程师考试资料", "上海有色网 smm.cn"],
      },
    ],
  },
  {
    jobName: "测绘工程师",
    requiredScores: {
      "测量学与仪器": 4,
      "GIS空间分析": 4,
      "无人机航测": 3,
      "遥感与影像处理": 3,
      "三维建模与点云": 2
    },
    skillRefs: [
      { name: "测量学与仪器", targetLevel: 4 },
      { name: "GIS空间分析", targetLevel: 4 },
      { name: "无人机航测", targetLevel: 3 },
      { name: "遥感与影像处理", targetLevel: 3 },
      { name: "三维建模与点云", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "测量基础",
        goal: "建立测量学知识体系",
        tasks: [
          {
            name: "学习测量学原理",
            hours: 5,
            scope: "测量学基本概念、误差理论、高程测量/角度测量/距离测量原理",
            deliverable: "测量学原理知识笔记",
          },
          {
            name: "练习全站仪/GNSS仪器操作",
            hours: 6,
            scope: "全站仪架设/对中整平/观测；GNSS RTK基准站/流动站设置和测量",
            deliverable: "仪器操作练习记录和观测数据",
          },
          {
            name: "学习制图基础",
            hours: 4,
            scope: "地形图基本知识、图式符号、比例尺、等高线、制图规范",
            deliverable: "制图基础笔记和地形图识读练习",
          },
        ],
        related_skills: ["测量学与仪器"],
        defaultDuration: "4周",
        projects: ["练习全站仪/GNSS仪器操作并记录", "完成1份制图基础练习"],
        resources: ["《测量学》", "中国测绘学会 csgis.org.cn"],
      },
      {
        phase: "GIS与航测",
        goal: "掌握数字化工具和航测技能",
        tasks: [
          {
            name: "学习ArcGIS空间分析",
            hours: 5,
            scope: "ArcGIS空间分析工具：缓冲区/叠加/网络/表面/插值分析",
            deliverable: "ArcGIS空间分析操作笔记",
          },
          {
            name: "完成3个空间分析项目",
            hours: 7,
            scope: "3个不同类型空间分析（选址/可达性/适宜性评价），从数据到分析到出图",
            deliverable: "3个空间分析报告（含分析过程和专题图）",
          },
          {
            name: "完成1个无人机航测项目并用Pix4D处理数据",
            hours: 8,
            scope: "无人机航线规划/飞行拍摄，Pix4D空三解算/点云生成/正射影像/三维建模",
            deliverable: "1份无人机航测项目报告（含正射影像和三维模型）",
          },
        ],
        related_skills: ["GIS空间分析", "无人机航测"],
        defaultDuration: "4周",
        projects: ["完成3个ArcGIS空间分析项目", "完成1个无人机航测项目并用Pix4D处理"],
        resources: ["ArcGIS官方文档", "Pix4D官方教程 pix4d.com"],
      },
      {
        phase: "遥感与三维",
        goal: "掌握遥感影像处理和三维建模",
        tasks: [
          {
            name: "学习ENVI/ERDAS遥感影像处理",
            hours: 5,
            scope: "ENVI/ERDAS基本操作，影像预处理（辐射校正/几何校正/融合/裁剪）",
            deliverable: "ENVI/ERDAS操作笔记和预处理练习",
          },
          {
            name: "完成1个遥感影像分类项目",
            hours: 7,
            scope: "选取1幅遥感影像，完成监督分类/非监督分类、精度评价和专题图制作",
            deliverable: "1份遥感影像分类报告（含分类图和精度评价表）",
          },
          {
            name: "用ContextCapture做1个三维建模",
            hours: 7,
            scope: "ContextCapture（CC）倾斜摄影三维建模，数据导入/空三/模型生成/修模",
            deliverable: "1份三维建模成果（含OSGB模型和精度报告）",
          },
        ],
        related_skills: ["遥感与影像处理", "三维建模与点云"],
        defaultDuration: "3周",
        projects: ["完成1个遥感影像分类项目", "用ContextCapture做1个三维建模"],
        resources: ["ENVI官方文档", "ContextCapture教程"],
      },
      {
        phase: "项目实践",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合测量报告、GIS分析、点云模型与专题地图成完整项目",
            hours: 6,
            scope: "将前阶段产出的测量报告、GIS空间分析、点云三维模型、专题地图整合为完整测绘项目案例",
            deliverable: "1份测绘项目案例文档（含测量报告、GIS分析、点云模型、专题地图）",
          },
          {
            name: "搭建地图作品集与GitHub展示",
            hours: 4,
            scope: "整理3-5个地图作品与GIS分析项目，上传到GitHub及个人主页形成可分享作品集",
            deliverable: "1个GitHub作品集链接 + 1份3-5个地图作品展示文档",
          },
          {
            name: "注册测绘师模拟面试与能力自测",
            hours: 5,
            scope: "围绕测量计算、GIS操作、无人机航测、规范标准4个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["测量学与仪器", "GIS空间分析"],
        defaultDuration: "4周",
        projects: ["参与1个测绘项目并输出报告", "完成1套专题地图制作"],
        resources: ["注册测绘师考试资料", "自然资源部 mnr.gov.cn"],
      },
    ],
  },
  {
    jobName: "船舶/海事工程师",
    requiredScores: {
      "船舶设计原理": 4,
      "船舶结构与建造": 4,
      "轮机与动力系统": 3,
      "海洋工程": 3,
      "智能航运": 2
    },
    skillRefs: [
      { name: "船舶设计原理", targetLevel: 4 },
      { name: "船舶结构与建造", targetLevel: 4 },
      { name: "轮机与动力系统", targetLevel: 3 },
      { name: "海洋工程", targetLevel: 3 },
      { name: "智能航运", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "力学与设计基础",
        goal: "建立船舶设计能力",
        tasks: [
          {
            name: "学习流体力学和结构力学",
            hours: 5,
            scope: "流体静力学/动力学、船体阻力/推进；结构力学应力分析/梁理论/稳定性",
            deliverable: "流体力学和结构力学知识笔记",
          },
          {
            name: "学习船舶设计原理",
            hours: 5,
            scope: "船舶主尺度/船型系数/排水量/稳性/浮性/不沉性",
            deliverable: "船舶设计原理知识图谱",
          },
          {
            name: "用CAD建模1个船型",
            hours: 7,
            scope: "AutoCAD/Rhino中完成船体线型建模（型线图/横剖面/纵剖面/水线面）",
            deliverable: "1个船型CAD三维模型和型线图",
          },
        ],
        related_skills: ["船舶设计原理"],
        defaultDuration: "4周",
        projects: ["用CAD建模1个船型", "整理船舶设计原理知识图谱"],
        resources: ["《船舶设计原理》", "中国船舶集团有限公司 cssc.net"],
      },
      {
        phase: "结构与轮机",
        goal: "掌握建造和动力知识",
        tasks: [
          {
            name: "学习船体结构和焊接工艺",
            hours: 5,
            scope: "船体板架结构/骨架结构、分段建造、焊接方法（电弧焊/气体保护焊）和检验",
            deliverable: "船体结构和焊接工艺知识笔记",
          },
          {
            name: "学习轮机系统原理",
            hours: 4,
            scope: "船舶动力装置（柴油机/汽轮机）、轴系/螺旋桨、辅机系统、管系",
            deliverable: "轮机系统原理笔记和系统图",
          },
          {
            name: "完成1个轮机系统选型方案",
            hours: 7,
            scope: "根据船舶类型和功率需求，选型主机/推进器/辅机，编制选型计算书",
            deliverable: "1份轮机系统选型方案（含计算过程和设备清单）",
          },
        ],
        related_skills: ["船舶结构与建造", "轮机与动力系统"],
        defaultDuration: "4周",
        projects: ["完成1个轮机系统选型方案", "整理船体焊接工艺手册"],
        resources: ["《船舶结构力学》", "《轮机工程》"],
      },
      {
        phase: "海洋工程与智能",
        goal: "掌握海洋工程和前沿技术",
        tasks: [
          {
            name: "完成1个海洋平台系泊分析",
            hours: 7,
            scope: "海洋平台系泊系统类型/环境载荷计算/系泊力分析/稳性校核",
            deliverable: "1份海洋平台系泊分析报告",
          },
          {
            name: "做1个海底管道设计案例",
            hours: 6,
            scope: "海底管道选线/管径壁厚设计/稳定性分析/防腐设计",
            deliverable: "1份海底管道设计案例报告",
          },
          {
            name: "调研1个无人船项目案例",
            hours: 5,
            scope: "调研无人船（USV）项目的技术方案/应用场景/发展现状",
            deliverable: "1份无人船项目调研报告",
          },
        ],
        related_skills: ["海洋工程", "智能航运"],
        defaultDuration: "3周",
        projects: ["完成1个海洋平台系泊分析", "调研1个无人船项目案例并输出报告"],
        resources: ["《海洋工程学》", "中国海事服务网 cnss.com.cn"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合船体结构图、设计计算书、轮机方案与仿真报告成完整项目",
            hours: 6,
            scope: "将前阶段产出的船体结构图、设计计算书、轮机动力方案、海洋工程仿真报告整合为完整船舶设计项目案例",
            deliverable: "1份船舶设计项目案例文档（含结构图、计算书、轮机方案、仿真报告）",
          },
          {
            name: "搭建作品集文档并完善LinkedIn展示",
            hours: 3,
            scope: "用Notion/语雀整理3-5个船舶设计/海洋工程项目作品，完善LinkedIn个人主页展示项目经历",
            deliverable: "1份作品集文档链接 + 1个LinkedIn主页链接",
          },
          {
            name: "船舶海事工程师面试与能力自测",
            hours: 5,
            scope: "围绕船舶原理、结构设计、轮机系统、项目经验4个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["船舶设计原理", "船舶结构与建造"],
        defaultDuration: "4周",
        projects: ["绘制1套船体结构图", "在船厂/设计院实习并输出报告"],
        resources: ["中国船级社 cc.org.cn", "《船体结构图识图与绘制》"],
      },
    ],
  },
  {
    jobName: "档案/图书情报/信息管理",
    requiredScores: {
      "信息组织与编目": 4,
      "信息检索": 4,
      "数字化与保护": 3,
      "数据库与系统": 3,
      "知识图谱": 2
    },
    skillRefs: [
      { name: "信息组织与编目", targetLevel: 4 },
      { name: "信息检索", targetLevel: 4 },
      { name: "数字化与保护", targetLevel: 3 },
      { name: "数据库与系统", targetLevel: 3 },
      { name: "知识图谱", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "信息科学基础",
        goal: "建立专业知识体系",
        tasks: [
          {
            name: "学习信息组织原理",
            hours: 5,
            scope: "信息组织基本概念、元数据、本体、分类法/主题法/ ontology",
            deliverable: "信息组织原理知识图谱",
          },
          {
            name: "学习编目和分类法",
            hours: 4,
            scope: "MARC编目格式、AACR2/RDA编目规则、中图法/杜威法分类体系",
            deliverable: "编目和分类法操作笔记",
          },
          {
            name: "了解数字档案馆/图书馆",
            hours: 4,
            scope: "数字档案馆/图书馆建设模式、数字资源管理、长期保存策略",
            deliverable: "数字档案馆/图书馆调研报告",
          },
        ],
        related_skills: ["信息组织与编目"],
        defaultDuration: "4周",
        projects: ["整理信息组织原理知识图谱", "梳理编目和分类法手册"],
        resources: ["《信息组织学》", "中国知网 cnki.net"],
      },
      {
        phase: "数字化与检索",
        goal: "掌握数字化工具和检索方法",
        tasks: [
          {
            name: "学习数据库和检索系统",
            hours: 5,
            scope: "关系数据库基础、布尔检索/向量检索、CNKI/万方等检索系统操作",
            deliverable: "数据库和检索系统操作笔记",
          },
          {
            name: "学习数字化保护技术",
            hours: 4,
            scope: "文献数字化（扫描/OCR）、数字水印、数据备份和灾备、数字保存格式",
            deliverable: "数字化保护技术清单",
          },
          {
            name: "完成10个复杂检索课题",
            hours: 6,
            scope: "10个不同学科领域的复杂检索课题，练习检索策略/数据库选择/结果筛选",
            deliverable: "10个检索课题记录（含检索式和结果分析）",
          },
        ],
        related_skills: ["信息检索", "数字化与保护"],
        defaultDuration: "4周",
        projects: ["完成10个复杂检索课题并总结方法", "整理数字化保护技术清单"],
        resources: ["《信息检索》", "国家图书馆 nlc.cn"],
      },
      {
        phase: "数据库与系统",
        goal: "掌握数据库和信息管理系统",
        tasks: [
          {
            name: "学习SQL基础",
            hours: 5,
            scope: "SQL基本语法（CREATE/INSERT/SELECT/UPDATE/DELETE）、JOIN/子查询/聚合函数",
            deliverable: "SQL基础练习题集",
          },
          {
            name: "用SQL完成1个数据查询项目",
            hours: 6,
            scope: "用SQL对1个数据集完成多维度查询/统计/分析，编写复杂查询语句",
            deliverable: "1份SQL查询项目（含数据集和查询脚本）",
          },
          {
            name: "搭建1个小型档案管理系统",
            hours: 8,
            scope: "从需求分析到数据库设计到前后端实现，搭建简易档案管理系统",
            deliverable: "1个可运行的档案管理系统原型",
          },
        ],
        related_skills: ["数据库与系统"],
        defaultDuration: "3周",
        projects: ["用SQL完成1个数据查询项目", "搭建1个小型档案管理系统"],
        resources: ["《数据库系统概论》", "LeetCode SQL题库"],
      },
      {
        phase: "实践与认证",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合编目记录、数字化方案、数据库设计与知识图谱成完整项目",
            hours: 5,
            scope: "将前阶段产出的编目记录、数字化保护方案、数据库设计、知识图谱整合为完整信息管理项目案例",
            deliverable: "1份信息管理项目案例文档（含编目、数字化方案、数据库设计、知识图谱）",
          },
          {
            name: "搭建项目案例作品集并完善LinkedIn展示",
            hours: 3,
            scope: "整理3-5个信息管理/档案数字化/数据库设计项目案例，完善LinkedIn个人主页展示项目经历",
            deliverable: "1份项目案例作品集 + 1个LinkedIn主页链接",
          },
          {
            name: "图书情报档案面试与能力自测",
            hours: 4,
            scope: "围绕编目规则、检索技巧、数据库操作、标准规范4个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["知识图谱", "信息组织与编目"],
        defaultDuration: "4周",
        projects: ["完成1批档案数字化扫描", "备考档案专业技术资格"],
        resources: ["档案专业技术资格考试资料", "国家档案局 saac.gov.cn"],
      },
    ],
  },
  {
    jobName: "保险/精算师",
    requiredScores: {
      "概率论与数理统计": 4,
      "精算模型": 4,
      "风险管理与合规": 3,
      "数据分析编程": 3,
      "保险科技": 2
    },
    skillRefs: [
      { name: "概率论与数理统计", targetLevel: 4 },
      { name: "精算模型", targetLevel: 4 },
      { name: "风险管理与合规", targetLevel: 3 },
      { name: "数据分析编程", targetLevel: 3 },
      { name: "保险科技", targetLevel: 2 }
    ],
    baseRoadmap: [
      {
        phase: "数学基础",
        goal: "建立精算数学基础",
        tasks: [
          {
            name: "学习概率论和随机过程",
            hours: 5,
            scope: "概率论基础（分布/期望/方差/大数定律）、随机过程（马尔可夫链/泊松过程/布朗运动）",
            deliverable: "概率论和随机过程知识笔记及习题",
          },
          {
            name: "学习利息理论和生存模型",
            hours: 5,
            scope: "利息理论（单利/复利/贴现/年金）、生存模型（生命表/生存函数/死力）",
            deliverable: "利息理论和生存模型笔记及计算练习",
          },
          {
            name: "做50道精算考试练习题",
            hours: 6,
            scope: "SOA Exam P/FM或中国精算师考试真题，覆盖概率/利息理论/生存模型",
            deliverable: "50道练习题解答和错题集",
          },
        ],
        related_skills: ["概率论与数理统计"],
        defaultDuration: "4周",
        projects: ["做50道精算考试练习题并整理错题", "整理概率论和随机过程知识图谱"],
        resources: ["《概率论与数理统计》", "SOA精算考试资料 soa.org"],
      },
      {
        phase: "精算模型",
        goal: "掌握定价和准备金计算",
        tasks: [
          {
            name: "学习损失分布和风险模型",
            hours: 5,
            scope: "损失分布（指数/伽马/帕累托/对数正态）、聚合风险模型/个体风险模型/破产理论",
            deliverable: "损失分布和风险模型知识笔记",
          },
          {
            name: "完成3个产品定价练习",
            hours: 7,
            scope: "3个不同险种（寿险/健康险/财产险）的定价计算，含纯保费/附加保费/利润",
            deliverable: "3份产品定价练习报告（含定价模型和计算过程）",
          },
          {
            name: "用Excel/Python做1个准备金评估",
            hours: 7,
            scope: "用链梯法/Bornhuetter-Ferguson法等评估未到期/未决准备金",
            deliverable: "1份准备金评估报告（含Excel/Python模型和结果分析）",
          },
        ],
        related_skills: ["精算模型"],
        defaultDuration: "4周",
        projects: ["完成3个产品定价练习", "用Excel/Python做1个准备金评估"],
        resources: ["《精算模型》", "中国精算师协会 eca.org.cn"],
      },
      {
        phase: "风险与编程",
        goal: "掌握风险管理和数据分析编程",
        tasks: [
          {
            name: "学习偿二代体系和IFRS 17",
            hours: 5,
            scope: "中国偿二代（C-ROSS）三支柱框架、IFRS 17保险合同会计准则",
            deliverable: "偿二代和IFRS 17知识笔记",
          },
          {
            name: "分析1家保险公司的偿付能力报告",
            hours: 6,
            scope: "选取1家上市险企，分析其偿付能力充足率/风险管理/资本结构",
            deliverable: "1份保险公司偿付能力分析报告",
          },
          {
            name: "用Python做1个损失分布拟合",
            hours: 7,
            scope: "用Python对1组理赔数据拟合损失分布（最大似然估计/拟合优度检验）",
            deliverable: "1份损失分布拟合分析报告（含Python代码和拟合结果）",
          },
        ],
        related_skills: ["风险管理与合规", "数据分析编程"],
        defaultDuration: "3周",
        projects: ["分析1家保险公司偿付能力报告", "用Python做1个损失分布拟合"],
        resources: ["《偿二代制度体系》", "Python数据分析教程"],
      },
      {
        phase: "认证与就业",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合精算模型、定价方案、风险评估与数据分析报告成完整项目",
            hours: 6,
            scope: "将前阶段产出的精算模型、产品定价方案、风险评估报告、Python数据分析整合为完整精算项目案例",
            deliverable: "1份精算项目案例文档（含模型、定价方案、风险评估、数据分析报告）",
          },
          {
            name: "搭建GitHub代码作品集与案例文档展示",
            hours: 4,
            scope: "在GitHub上传精算建模与数据分析代码，用Notion/语雀整理3-5个精算案例形成可分享作品集",
            deliverable: "1个GitHub作品集链接 + 1份3-5个精算案例文档",
          },
          {
            name: "精算师面试与能力自测",
            hours: 5,
            scope: "围绕概率统计、精算建模、编程能力、风险管理4个维度，自测10道问答题并录音复盘",
            deliverable: "10道题回答记录 + 自评分数（1-5分）+ 薄弱项清单",
          },
        ],
        related_skills: ["保险科技", "精算模型"],
        defaultDuration: "5周",
        projects: ["备考SOA/中国精算师", "调研1个保险科技应用案例"],
        resources: ["SOA官方考试 soa.org", "中国精算师协会 eca.org.cn"],
      },
    ],
  },
  {
    jobName: "工业设计师",
    requiredScores: {
      "设计思维与方法": 4,
      "手绘与建模": 4,
      "材料与制造工艺": 3,
      "渲染与展示": 3,
      "用户研究": 2
    },
    skillRefs: [
      { name: "设计思维与方法", targetLevel: 4 },
      { name: "手绘与建模", targetLevel: 4 },
      { name: "材料与制造工艺", targetLevel: 3 },
      { name: "渲染与展示", targetLevel: 3 },
      { name: "用户研究", targetLevel: 2, gapOverride: "以用户为中心设计，需学习访谈方法" }
    ],
    baseRoadmap: [
      {
        phase: "设计基础",
        goal: "建立设计能力和思维",
        tasks: [
          {
            name: "学习设计史和设计思维",
            hours: 5,
            scope: "工业设计发展史（包豪斯/流线型/极简主义）、设计思维流程（共情/定义/构想/原型/测试）",
            deliverable: "设计史时间线和设计思维流程笔记",
          },
          {
            name: "每天手绘5个方案并整理成册",
            hours: 7,
            scope: "每天5个产品手绘方案（透视/结构/细节），练习线条/马克笔/彩铅表现",
            deliverable: "1本手绘方案册（含至少100个方案）",
          },
          {
            name: "学习Rhino建模",
            hours: 5,
            scope: "Rhino曲面建模基础（NURBS曲线/曲面/修剪/融合）、产品建模流程",
            deliverable: "Rhino建模操作笔记和1个基础练习模型",
          },
        ],
        related_skills: ["设计思维与方法", "手绘与建模"],
        defaultDuration: "4周",
        projects: ["每天手绘5个方案并整理成册", "用Rhino完成1个产品建模"],
        resources: ["《工业设计史》", "Rhino官方教程 rhino3d.com"],
      },
      {
        phase: "材料与工艺",
        goal: "掌握制造知识和渲染技能",
        tasks: [
          {
            name: "学习常见材料和工艺（注塑/冲压/CNC）",
            hours: 5,
            scope: "塑料材料（ABS/PP/PC）注塑成型、金属材料冲压/钣金、CNC数控加工",
            deliverable: "材料和工艺知识笔记",
          },
          {
            name: "整理1份常见工艺手册",
            hours: 5,
            scope: "整理注塑/冲压/CNC/3D打印/阳极氧化等常见工艺的流程/精度/成本/适用场景",
            deliverable: "1份常见工艺手册（含工艺对比表）",
          },
          {
            name: "为1个产品设计完整工艺方案",
            hours: 7,
            scope: "选取1个产品，分析零件结构，为每个零件选择材料和工艺，编制工艺方案",
            deliverable: "1份产品工艺方案（含零件清单/材料/工艺/装配流程）",
          },
        ],
        related_skills: ["材料与制造工艺"],
        defaultDuration: "4周",
        projects: ["整理1份常见工艺手册", "为1个产品设计完整工艺方案"],
        resources: ["《材料与制造工艺》", "《工业设计材料与加工工艺》"],
      },
      {
        phase: "渲染与用户研究",
        goal: "掌握渲染和用户研究方法",
        tasks: [
          {
            name: "学习Keyshot/V-Ray渲染",
            hours: 5,
            scope: "Keyshot实时渲染（材质/灯光/环境/相机）、V-Ray渲染参数和场景设置",
            deliverable: "Keyshot/V-Ray渲染操作笔记",
          },
          {
            name: "完成10张高质量产品效果图",
            hours: 7,
            scope: "10张不同材质/灯光/场景的产品渲染图，练习金属/塑料/玻璃等材质表现",
            deliverable: "10张高质量产品渲染效果图",
          },
          {
            name: "完成1次用户访谈并输出报告",
            hours: 6,
            scope: "设计用户访谈提纲，招募3-5位用户进行访谈，整理洞察并输出报告",
            deliverable: "1份用户访谈报告（含访谈记录和需求洞察）",
          },
        ],
        related_skills: ["渲染与展示", "用户研究"],
        defaultDuration: "3周",
        projects: ["完成10张高质量产品效果图", "完成1次用户访谈并输出报告"],
        resources: ["Keyshot官方教程 keyshot.com", "《用户研究方法》"],
      },
      {
        phase: "作品集",
        goal: "项目整合与能力自测",
        tasks: [
          {
            name: "整合设计手稿、3D模型、渲染图、设计说明与用户研究报告成完整作品集",
            hours: 7,
            scope: "将前阶段产出的设计手稿、Rhino/SolidWorks 3D模型、Keyshot渲染图、设计说明、用户研究报告整合为完整工业设计项目档案",
            deliverable: "1份工业设计作品集（含手稿、3D模型、渲染图、设计说明、用户研究）",
          },
          {
            name: "搭建Behance作品集并准备红点奖参赛材料",
            hours: 4,
            scope: "在Behance上传3个完整设计项目，按红点奖参赛规范整理1份参赛材料包",
            deliverable: "Behance作品集链接 + 1份红点奖参赛材料包",
          },
          {
            name: "工业设计师面试与能力自测",
            hours: 6,
            scope: "围绕设计讲解、手绘表达、材料工艺、设计思维4个维度，自测10道问答题并完成1次命题手绘录音复盘",
            deliverable: "10道题回答记录 + 1次命题手绘稿 + 自评分数（1-5分）",
          },
        ],
        related_skills: ["设计思维与方法", "手绘与建模", "渲染与展示"],
        defaultDuration: "5周",
        projects: ["完成3个完整设计项目", "建立个人作品集并参加设计竞赛"],
        resources: ["Behance设计社区 behance.net", "红点设计奖 red-dot.org"],
      },
    ],
  },
];

/** 保持向后兼容：合并 skillLibrary 和岗位模板 */
export function getJobTemplate(jobName: string): { jobName: string; skills: V2Skill[]; baseRoadmap: V2RoadmapPhase[] } | undefined {
  const template = JOB_TEMPLATES.find((t) => t.jobName === jobName);
  if (!template) return undefined;

  const skills: V2Skill[] = template.skillRefs.map((ref) => {
    const bp = getSkillBlueprint(ref.name);
    return {
      name: ref.name,
      category: bp?.category || "core",
      targetLevel: ref.targetLevel,
      gap: ref.gapOverride || bp?.description || "",
    };
  });

  return { jobName: template.jobName, skills, baseRoadmap: template.baseRoadmap };
}

/** 所有岗位名称列表 */
export const ALL_JOB_NAMES: string[] = JOB_TEMPLATES.map((t) => t.jobName);

/** 获取岗位的能力要求分数（模块十：就绪度检测用） */
export function getJobRequiredScores(jobName: string): Record<string, number> | undefined {
  const template = JOB_TEMPLATES.find((t) => t.jobName === jobName);
  return template?.requiredScores;
}

// ============ 行业关键词 → 候选细分岗位映射 ============
// 用户输入行业/关键词时，自动匹配相关细分岗位
const INDUSTRY_KEYWORDS: { keywords: string[]; jobs: string[] }[] = [
  // 法律行业
  {
    keywords: ["法务", "法律", "律师", "法学", "合规", "知产", "知识产权", "合同", "诉讼", "仲裁"],
    jobs: ["律师/法务", "公务员/公共管理"],
  },
  // 计算机/IT行业
  {
    keywords: ["程序员", "开发", "编程", "代码", "软件", "互联网", "IT", "计算机", "前端", "后端", "全栈", "工程"],
    jobs: ["后端开发工程师", "前端开发工程师", "AI工程师", "嵌入式开发工程师"],
  },
  // AI/人工智能行业
  {
    keywords: ["AI", "人工智能", "大模型", "LLM", "机器学习", "深度学习", "算法", "数据科学"],
    jobs: ["AI工程师", "AI产品经理", "数据分析师"],
  },
  // 数据行业
  {
    keywords: ["数据", "数据分析", "大数据", "BI", "商业智能"],
    jobs: ["数据分析师", "AI工程师", "财务分析师"],
  },
  // 产品行业
  {
    keywords: ["产品", "PM", "产品经理", "产品助理"],
    jobs: ["产品经理", "AI产品经理", "运营专员"],
  },
  // 运营行业
  {
    keywords: ["运营", "互联网运营", "用户运营", "活动运营"],
    jobs: ["运营专员", "新媒体运营", "跨境电商运营", "电商运营"],
  },
  // 新媒体/内容行业
  {
    keywords: ["新媒体", "自媒体", "内容", "短视频", "公众号", "小红书", "文案", "编辑"],
    jobs: ["新媒体运营", "记者/编辑/传媒", "运营专员"],
  },
  // 电商/跨境
  {
    keywords: ["电商", "跨境", "外贸", "亚马逊", "独立站"],
    jobs: ["跨境电商运营", "电商运营", "销售/商务BD"],
  },
  // 翻译/语言行业
  {
    keywords: ["翻译", "本地化", "口译", "笔译", "英语", "外语"],
    jobs: ["翻译/本地化", "教师/教研", "跨境电商运营"],
  },
  // 教育行业
  {
    keywords: ["教育", "老师", "教师", "教研", "培训", "教学", "讲师"],
    jobs: ["教师/教研", "公务员/公共管理"],
  },
  // 设计行业
  {
    keywords: ["设计", "设计师", "UI", "UX", "交互", "视觉", "平面"],
    jobs: ["UI/UX设计师", "工业设计师", "艺术家/插画师"],
  },
  // 人力资源
  {
    keywords: ["人力", "HR", "人力资源", "招聘", "薪酬", "绩效"],
    jobs: ["人力资源专员", "咨询顾问"],
  },
  // 财务/金融
  {
    keywords: ["财务", "会计", "金融", "投资", "证券", "银行", "审计", "税务", "精算", "保险"],
    jobs: ["财务分析师", "保险/精算师", "咨询顾问"],
  },
  // 机械/制造
  {
    keywords: ["机械", "制造", "工业", "设备", "自动化", "机械设计"],
    jobs: ["机械设计工程师", "工业设计师", "嵌入式开发工程师"],
  },
  // 电子/嵌入式
  {
    keywords: ["电子", "嵌入式", "硬件", "芯片", "半导体", "单片机", "集成电路"],
    jobs: ["嵌入式开发工程师", "芯片/半导体工程师", "电气工程师"],
  },
  // 土木/建筑
  {
    keywords: ["土木", "建筑", "工程", "施工", "结构", "建筑设计"],
    jobs: ["建筑/土木工程师", "建筑师"],
  },
  // 园林/景观
  {
    keywords: ["园林", "景观", "风景园林", "园艺", "城市规划", "绿化"],
    jobs: ["园林/风景园林设计师", "建筑师", "农业/农艺师"],
  },
  // 城乡规划
  {
    keywords: ["城乡规划", "规划师", "规划", "国土空间", "控规", "详规", "总规", "城市设计", "区域规划", "城镇体系"],
    jobs: ["城乡规划师", "园林/风景园林设计师", "建筑师"],
  },
  // 医学/医疗
  {
    keywords: ["医生", "医学", "医疗", "临床", "医院"],
    jobs: ["医生/临床医师", "护士/护理", "药剂师/药学"],
  },
  // 康复/护理
  {
    keywords: ["康复", "护理", "护士", "运动康复", "理疗"],
    jobs: ["康复训练师", "护士/护理", "健身教练/运动康复"],
  },
  // 生物/医药
  {
    keywords: ["生物", "生物医药", "生命科学", "基因", "制药"],
    jobs: ["生物医药/生物信息研发", "科研人员/科学家", "药剂师/药学"],
  },
  // 化工/材料
  {
    keywords: ["化工", "材料", "化学", "高分子", "材料科学"],
    jobs: ["化学/材料工程师", "科研人员/科学家"],
  },
  // 环境/环保
  {
    keywords: ["环境", "环保", "环境工程", "环境科学", "碳中和", "新能源"],
    jobs: ["环境科学/环保工程师", "新能源/碳中和工程师"],
  },
  // 心理/咨询
  {
    keywords: ["心理", "心理咨询", "咨询", "社工", "社会"],
    jobs: ["心理学/心理咨询师", "社会工作者/社工", "咨询顾问"],
  },
  // 销售/商务
  {
    keywords: ["销售", "商务", "BD", "市场", "营销", "客户"],
    jobs: ["销售/商务BD", "新媒体运营", "咨询顾问"],
  },
  // 游戏行业
  {
    keywords: ["游戏", "游戏开发", "游戏设计", "独立游戏"],
    jobs: ["游戏开发/设计师", "前端开发工程师"],
  },
  // 网络安全
  {
    keywords: ["安全", "网络安全", "信息安全", "渗透", "黑客", "密码学"],
    jobs: ["网络安全工程师", "芯片/半导体工程师"],
  },
  // 传媒/影视
  {
    keywords: ["传媒", "影视", "导演", "编导", "新闻", "记者", "媒体"],
    jobs: ["记者/编辑/传媒", "影视/导演/编导", "新媒体运营"],
  },
  // 艺术/表演
  {
    keywords: ["艺术", "音乐", "表演", "舞蹈", "演员", "插画", "绘画"],
    jobs: ["艺术家/插画师", "音乐/表演艺术"],
  },
  // 农业/林业
  {
    keywords: ["农业", "林业", "农艺", "农学", "种植"],
    jobs: ["农业/农艺师", "园林/风景园林设计师"],
  },
  // 兽医/动物
  {
    keywords: ["兽医", "动物", "宠物", "畜牧"],
    jobs: ["兽医/动物医学"],
  },
  // 航空航天
  {
    keywords: ["航空", "航天", "飞机", "火箭", "飞行器"],
    jobs: ["航空航天工程师", "机械设计工程师"],
  },
  // 船舶/海事
  {
    keywords: ["船舶", "海事", "航海", "海运"],
    jobs: ["船舶/海事工程师"],
  },
  // 地质/矿业
  {
    keywords: ["地质", "矿业", "矿产", "采矿", "勘探"],
    jobs: ["地质/矿业工程师", "测绘工程师"],
  },
  // 测绘/地理
  {
    keywords: ["测绘", "测量", "地理", "GIS", "遥感"],
    jobs: ["测绘工程师", "建筑/土木工程师"],
  },
  // 电气/电力
  {
    keywords: ["电气", "电力", "电路", "电网", "电气工程"],
    jobs: ["电气工程师", "嵌入式开发工程师"],
  },
  // 酒店管理/旅游
  {
    keywords: ["酒店", "旅游", "旅管", "酒店管理", "旅行"],
    jobs: ["酒店管理/旅游", "销售/商务BD"],
  },
  // 服装/纺织
  {
    keywords: ["服装", "纺织", "服装设计", "时尚"],
    jobs: ["服装/纺织设计师", "艺术家/插画师"],
  },
  // 食品/营养
  {
    keywords: ["食品", "营养", "营养师", "食品安全", "食品科学"],
    jobs: ["食品科学/营养师"],
  },
  // 档案/图书/情报
  {
    keywords: ["档案", "图书", "情报", "信息管理", "图书馆"],
    jobs: ["档案/图书情报/信息管理"],
  },
  // 供应链/物流
  {
    keywords: ["供应链", "物流", "采购", "仓储", "运输"],
    jobs: ["供应链/物流管理"],
  },
  // 咨询
  {
    keywords: ["咨询", "管理咨询", "战略咨询"],
    jobs: ["咨询顾问", "财务分析师"],
  },
  // 公务员/公共管理
  {
    keywords: ["公务员", "考公", "事业编", "事业单位", "公共管理"],
    jobs: ["公务员/公共管理", "教师/教研"],
  },
  // 健身/运动
  {
    keywords: ["健身", "运动", "体育", "教练"],
    jobs: ["健身教练/运动康复", "康复训练师"],
  },
  // 科研/学术
  {
    keywords: ["科研", "研究", "学术", "科学家", "博士", "论文"],
    jobs: ["科研人员/科学家", "教师/教研"],
  },
  // 工业设计
  {
    keywords: ["工业设计", "产品设计（实体）"],
    jobs: ["工业设计师", "机械设计工程师"],
  },
];

/**
 * 计算两个字符串的字符重叠得分（0~1），忽略分隔符
 */
function charOverlapScore(a: string, b: string): number {
  const clean = (s: string) => s.replace(/[\s,，、;；/\\|【】\[\]（）()（）·.。!！?？+*\-]/g, "");
  const A = clean(a);
  const B = clean(b);
  if (!A || !B) return 0;
  let hit = 0;
  const bSet = new Set(B.split(""));
  for (const ch of A) if (bSet.has(ch)) hit++;
  return Math.max(hit / A.length, hit / B.length);
}

/**
 * 模糊匹配岗位：支持行业关键词自动推荐细分岗位
 * 优先级：1. 精确匹配  2. 行业关键词匹配  3. 子串/分词匹配  4. 字符重叠相似度兜底（≥0.35）
 * 5. 最终兜底：返回58个主流岗位供用户选择
 */
export function matchJobByInput(input: string): { matched: string; candidates: string[] } | null {
  if (!input || !input.trim()) return null;
  const text = input.trim();

  // 1. 精确匹配
  const exact = JOB_TEMPLATES.find((t) => t.jobName === text);
  if (exact) return { matched: exact.jobName, candidates: [exact.jobName] };

  const candidates = new Set<string>();

  // 2. 行业关键词匹配（双向包含：输入包含关键词，或关键词包含输入）
  for (const group of INDUSTRY_KEYWORDS) {
    for (const kw of group.keywords) {
      if (text.includes(kw) || kw.includes(text)) {
        for (const job of group.jobs) candidates.add(job);
        break;
      }
    }
  }

  // 3. 岗位名子串/分词模糊匹配
  const inputWords = text.split(/[\s,，、;；/\\|]+/).filter(Boolean);
  for (const t of JOB_TEMPLATES) {
    const name = t.jobName;
    if (name.includes(text) || text.includes(name)) {
      candidates.add(name);
      continue;
    }
    for (const w of inputWords) {
      if (w.length >= 2 && name.includes(w)) {
        candidates.add(name);
        break;
      }
    }
    // 反方向：岗位名里的任意词（≥2字）出现在输入中 → 算匹配
    const nameTokens = name.split(/[\/\-\s]+/).filter((s) => s.length >= 2);
    for (const tk of nameTokens) {
      if (text.includes(tk)) {
        candidates.add(name);
        break;
      }
    }
  }

  // 4. 字符重叠相似度兜底（≥0.35，例如"城规"→"城乡规划师"）
  if (candidates.size === 0) {
    const scored: { name: string; score: number }[] = [];
    for (const t of JOB_TEMPLATES) {
      const score = charOverlapScore(text, t.jobName);
      if (score >= 0.35) scored.push({ name: t.jobName, score });
    }
    scored.sort((a, b) => b.score - a.score);
    for (const s of scored.slice(0, 5)) candidates.add(s.name);
  }

  // 5. 最终兜底：返回全部58个岗位（不再返回null导致找不到）
  if (candidates.size === 0) {
    return { matched: ALL_JOB_NAMES[0], candidates: ALL_JOB_NAMES.slice(0, 20) };
  }

  const list = Array.from(candidates).slice(0, 8);
  return { matched: list[0], candidates: list };
}

/** 获取行业关键词匹配的候选岗位列表（用于输入框实时提示） */
export function getJobCandidatesByInput(input: string): string[] {
  if (!input || !input.trim() || input.length < 1) return ALL_JOB_NAMES.slice(0, 12);
  const result = matchJobByInput(input);
  if (!result) return [];
  return result.candidates;
}