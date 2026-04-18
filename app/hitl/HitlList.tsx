"use client";

import { useState } from "react";
import { HitlEntry, approveHitl, rejectHitl } from "@/lib/api";

export default function HitlList({ initial }: { initial: HitlEntry[] }) {
  const [items, setItems]     = useState<HitlEntry[]>(initial);
  const [loading, setLoading] = useState<string | null>(null);

  async function handle(slackTs: string, action: "approve" | "reject") {
    setLoading(slackTs);
    try {
      if (action === "approve") await approveHitl(slackTs);
      else                       await rejectHitl(slackTs);
      setItems((prev) => prev.filter((i) => i.slack_ts !== slackTs));
    } catch (e) {
      alert("처리 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setLoading(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800 px-6 py-12 text-center text-zinc-600 text-sm">
        승인 대기 중인 항목이 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const busy = loading === item.slack_ts;
        return (
          <div
            key={item.slack_ts}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-5 py-4 flex items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              {/* 제목 */}
              <p className="text-sm text-zinc-200 truncate font-medium">
                {item.subject || "(제목 없음)"}
              </p>
              {/* 발신자 */}
              <p className="text-xs text-zinc-500 truncate">
                {item.sender || "(발신자 없음)"}
              </p>
              {/* 메타 */}
              <p className="text-[10px] text-zinc-700">
                {new Date(item.created_at).toLocaleString("ko-KR")}
                <span className="ml-2 text-zinc-800">{item.email_id}</span>
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                disabled={busy}
                onClick={() => handle(item.slack_ts, "approve")}
                className="px-3 py-1.5 rounded text-xs bg-green-800 text-green-200 hover:bg-green-700 disabled:opacity-40 transition-colors"
              >
                {busy ? "..." : "승인"}
              </button>
              <button
                disabled={busy}
                onClick={() => handle(item.slack_ts, "reject")}
                className="px-3 py-1.5 rounded text-xs bg-red-900 text-red-300 hover:bg-red-800 disabled:opacity-40 transition-colors"
              >
                {busy ? "..." : "거절"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
