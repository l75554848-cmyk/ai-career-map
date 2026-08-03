"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SessionData, ProgressData, ReadinessResult } from "../types";
import { getCompletionRate } from "../lib/progressEngine";

function timeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;

  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const gradeStyle: Record<string, string> = {
  已就绪: "bg-[var(--success)]/15 text-[var(--success)]",
  接近就绪: "bg-[var(--accent3)]/15 text-[var(--accent3)]",
  待积累: "bg-[var(--danger)]/15 text-[var(--danger)]",
};

export default function MyMapsPage() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem("ai-career-map-session");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSessions(parsed);
        }
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  const handleDelete = (index: number) => {
    const next = sessions.filter((_, i) => i !== index);
    setSessions(next);
    try {
      localStorage.setItem("ai-career-map-session", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--bg3)]">
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <Link
            href="/"
            className="text-sm text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
          >
            ← 返回
          </Link>
          <h1 className="text-lg font-bold text-[var(--ink)]">
            我的地图（{sessions.length}张）
          </h1>
          <Link
            href="/"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            + 新建
          </Link>
        </header>

        {/* Empty state */}
        {sessions.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-5xl mb-4">🗺️</span>
            <h2 className="text-xl font-bold text-[var(--ink)] mb-2">
              还没有保存的地图
            </h2>
            <p className="text-sm text-[var(--muted)] mb-6 max-w-xs">
              生成你的第一张 AI 职业路线图，开始规划你的技能成长之路
            </p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-medium hover:opacity-90 transition-opacity"
            >
              去生成第一张地图 →
            </Link>
          </div>
        )}

        {/* Card list */}
        <div className="space-y-3">
          {sessions.map((session, index) => {
            const { userInput, result, timestamp, progress, readiness } =
              session;
            const totalWeeks = result?.roadmap?.totalWeeks ?? 0;
            const completion = progress
              ? getCompletionRate(progress)
              : { completed: 0, total: 0, percent: 0 };
            const grade = readiness?.grade;
            const weakDims = readiness?.weakDimensions ?? [];

            return (
              <div
                key={timestamp}
                className="rounded-xl bg-[var(--bg2)] border border-[var(--rule)] p-4 shadow-sm"
              >
                {/* Top row */}
                <div className="flex items-start justify-between mb-1">
                  <span className="font-bold text-[var(--ink)] text-base leading-snug">
                    {userInput.targetRole || "未命名"}
                  </span>
                  <span className="text-xs text-[var(--muted)] whitespace-nowrap ml-2">
                    {timeAgo(timestamp)}
                  </span>
                </div>

                {/* Second row */}
                <p className="text-sm text-[var(--muted)] mb-3">
                  {userInput.major}
                  {totalWeeks > 0 && ` · ${totalWeeks}周路线`}
                </p>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-1">
                    <span>学习进度</span>
                    <span>{completion.percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--rule)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${completion.percent}%` }}
                    />
                  </div>
                </div>

                {/* Bottom row */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    {grade && (
                      <span
                        className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
                          gradeStyle[grade] ?? "bg-[var(--rule)] text-[var(--muted)]"
                        }`}
                      >
                        {grade}
                      </span>
                    )}
                    {weakDims.slice(0, 2).map((d) => (
                      <span
                        key={d}
                        className="inline-block text-xs px-2 py-0.5 rounded-full bg-[var(--rule)] text-[var(--muted)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleDelete(index)}
                      className="text-xs text-[var(--muted)] hover:text-[var(--danger)] transition-colors"
                    >
                      删除
                    </button>
                    <Link
                      href={`/?session=${timestamp}`}
                      className="text-xs font-medium text-[var(--accent)] hover:underline"
                    >
                      查看地图 →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
