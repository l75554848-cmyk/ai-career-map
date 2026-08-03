// DeepSeek API 封装（客户端版）
// 通过 /api/deepseek 路由调用，API Key 留在服务端，不暴露给前端

// ============ 缓存工具 ============

function getCache(key: string): any | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (Date.now() - cached.timestamp > 24 * 60 * 60 * 1000) {
      localStorage.removeItem(key);
      return null;
    }
    return cached.data;
  } catch {
    return null;
  }
}

function setCache(key: string, data: any): void {
  try {
    localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // localStorage 满了或不可用，静默跳过
  }
}

// ============ 核心 API 调用（走服务端路由）============

export async function callDeepSeek(
  systemPrompt: string,
  userInput: string,
  options?: {
    cacheKey?: string;
    skipCache?: boolean;
    timeoutMs?: number;
  }
): Promise<any> {
  const { cacheKey, skipCache = false, timeoutMs = 30000 } = options || {};

  // 1. 先查本地缓存
  // v2: 加版本号前缀，让旧缓存自动失效
  const versionedKey = cacheKey ? `v2_${cacheKey}` : undefined;
  if (versionedKey && !skipCache) {
    const cached = getCache(versionedKey);
    if (cached) {
      console.log("[DeepSeek] 命中缓存:", versionedKey);
      return cached;
    }
  }

  // 2. 通过 Next.js API 路由调用（API Key 在服务端读取）
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch("/api/deepseek", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemPrompt,
        userInput,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API路由错误 ${res.status}: ${errText}`);
    }

    const parsed = await res.json();

    // 检查是否有 error 字段
    if (parsed.error) {
      throw new Error(parsed.error);
    }

    // 3. 写入缓存
    if (versionedKey) {
      setCache(versionedKey, parsed);
      console.log("[DeepSeek] 写入缓存:", versionedKey);
    }

    console.log("[DeepSeek] LLM 调用成功");
    return parsed;
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") throw new Error("API 调用超时");
    if (err instanceof SyntaxError) throw new Error("返回内容无法解析为 JSON");
    console.error("[DeepSeek] 调用失败:", err.message);
    throw err;
  }
}

export async function callWithFallback<T>(
  llmCall: () => Promise<T>,
  fallback: () => T | Promise<T>
): Promise<{ data: T; source: "llm" | "fallback" }> {
  try {
    const data = await llmCall();
    console.log("[LLM] 使用 LLM 结果");
    return { data, source: "llm" as const };
  } catch (err) {
    console.warn("[LLM] 回退到规则引擎:", (err as Error).message);
    const data = await fallback();
    return { data, source: "fallback" as const };
  }
}
