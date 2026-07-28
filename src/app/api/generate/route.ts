import { NextRequest, NextResponse } from "next/server";
import { GenerateResult } from "../../types";
import { pickTemplate, TEMPLATES } from "../../lib/templates";

const SYSTEM_PROMPT = `你是一位职业规划顾问。用户会提供自己的背景和目标岗位，你需要分析从当前状态到目标岗位的能力差距。

输出要求：
1. 返回合法 JSON，不要包含 markdown 标记
2. JSON 结构：
{
  "summary": "一句话总结用户的能力差距",
  "skills": [
    {
      "name": "能力名称",
      "category": "core|auxiliary|bonus",
      "currentLevel": 1-5,
      "targetLevel": 1-5,
      "gap": "差距说明",
      "suggestion": "提升建议"
    }
  ],
  "roadmap": [
    {
      "phase": "阶段名",
      "duration": "建议时长",
      "goal": "阶段目标",
      "tasks": ["具体任务1", "任务2"]
    }
  ]
}

分析维度：
- core: 目标岗位的核心硬技能（3-5 项）
- auxiliary: 辅助技能，不直接决定但影响表现（2-4 项）
- bonus: 加分项，有则更好（1-3 项）

注意：
1. 当前水平基于用户已有技能推断，不要假设用户具备未提及的能力
2. skills 数组至少包含 5 个能力项，不超过 12 个
3. roadmap 数组包含 3-6 个学习阶段
4. 根据"每周可投入学习时间"调整每个阶段的建议时长（5h/周则每阶段 3-4 周，20h+/周则每阶段 1-2 周）
5. 每个阶段的 tasks 包含 2-4 个具体可执行的任务
6. 所有文本用中文输出`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { major, stage, weeklyHours, targetRole, existingSkills, extraNote,
            goal, preferredCity, preferredIndustry, salaryExpectation, personalInfo, capabilityExpectation
    } = body;

    // 将补充信息拼接到 extraNote 中，传给 LLM
    const extraParts = [
      extraNote,
      goal ? `职业目标：${goal}` : "",
      preferredCity ? `期望城市：${preferredCity}` : "",
      preferredIndustry ? `期望行业：${preferredIndustry}` : "",
      salaryExpectation ? `薪资期望：${salaryExpectation}` : "",
      personalInfo ? `个人情况：${personalInfo}` : "",
      capabilityExpectation ? `能力期望：${capabilityExpectation}` : "",
    ].filter(Boolean);
    const combinedExtra = extraParts.join("\n");

    if (!major || !stage || !targetRole) {
      return NextResponse.json(
        { error: "必填字段缺失：专业背景、当前阶段、目标岗位" },
        { status: 400 }
      );
    }

    const apiKey = process.env.DEEPSEEK_API_KEY || process.env.LLM_API_KEY;

    // 无 API Key 时使用基于模板库的兜底
    if (!apiKey) {
      console.log("[generate] No API key, using template-based fallback for:", { major, targetRole });
      return NextResponse.json(
        pickTemplate(targetRole, major, weeklyHours)
      );
    }

    const userPrompt = `用户背景信息：
- 专业背景：${major}
- 当前阶段：${stage}
- 每周可投入学习时间：${weeklyHours}
- 目标岗位：${targetRole}
- 已有技能：${existingSkills || "无"}
- 补充信息：${combinedExtra || "无"}

请基于以上信息，深度分析这位用户从当前背景到目标岗位的能力差距，生成高度个性化的能力地图和学习路线。`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const apiBase = process.env.LLM_API_BASE || "https://api.deepseek.com/v1";
      const model = process.env.LLM_MODEL || "deepseek-chat";

      const response = await fetch(`${apiBase}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: 3000,
          response_format: { type: "json_object" },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!response.ok) {
        console.error(`[generate] API error: ${response.status}, fallback to template`);
        return NextResponse.json(
          pickTemplate(targetRole, major, weeklyHours)
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        return NextResponse.json(
          pickTemplate(targetRole, major, weeklyHours)
        );
      }

      let parsed: GenerateResult;
      try {
        parsed = JSON.parse(content);
      } catch {
        console.error("[generate] Failed to parse API response, fallback");
        return NextResponse.json(
          pickTemplate(targetRole, major, weeklyHours)
        );
      }

      if (!parsed.skills || !Array.isArray(parsed.skills) || parsed.skills.length < 3) {
        return NextResponse.json(
          pickTemplate(targetRole, major, weeklyHours)
        );
      }

      if (!parsed.roadmap || !Array.isArray(parsed.roadmap) || parsed.roadmap.length < 2) {
        return NextResponse.json(
          pickTemplate(targetRole, major, weeklyHours)
        );
      }

      return NextResponse.json(parsed);
    } catch (err) {
      clearTimeout(timeout);
      console.error("[generate] API call failed, fallback:", err);
      return NextResponse.json(
        pickTemplate(targetRole, major, weeklyHours)
      );
    }
  } catch {
    return NextResponse.json(
      { error: "请求处理失败" },
      { status: 500 }
    );
  }
}
