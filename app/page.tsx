import Link from "next/link";
import { fetchStats, fetchEmails, EmailLog } from "@/lib/api";

const ACTION_COLOR: Record<string, string> = {
  auto_register: "text-green-400",
  hitl_required: "text-yellow-400",
  pipeline:      "text-yellow-400",
  skip:          "text-zinc-600",
  archived:      "text-red-400",
  labeled:       "text-blue-400",
  notified:      "text-purple-400",
};

const ACTION_LABEL: Record<string, string> = {
  auto_register: "자동 등록",
  hitl_required: "HITL",
  pipeline:      "파이프라인",
  skip:          "스킵",
  archived:      "스팸 아카이브",
  labeled:       "뉴스레터 라벨",
  notified:      "Slack 알림",
};

const CATEGORY_COLOR: Record<string, string> = {
  calendar:   "text-blue-400",
  spam:       "text-red-400",
  newsletter: "text-yellow-400",
  important:  "text-purple-400",
  other:      "text-zinc-500",
};

export default async function DashboardPage() {
  let stats, emailData;
  try {
    [stats, emailData] = await Promise.all([fetchStats(), fetchEmails(5, 0)]);
  } catch {
    return (
      <div className="text-red-400 text-sm mt-10">
        백엔드에 연결할 수 없습니다.{" "}
        <code className="text-zinc-400">NEXT_PUBLIC_API_URL</code>을 확인하세요.
      </div>
    );
  }

  const recentEmails: EmailLog[] = emailData.emails;

  return (
    <div className="space-y-8">
      <h1 className="text-lg font-semibold text-zinc-200">대시보드</h1>

      {/* 핵심 지표 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="총 처리 이메일" value={stats.total} />
        <StatCard label="자동 등록" value={stats.by_action["auto_register"] ?? 0} color="text-green-400" />
        <StatCard label="HITL 대기" value={stats.hitl_pending} color="text-yellow-400" href="/hitl" />
        <StatCard label="스킵" value={stats.by_action["skip"] ?? 0} color="text-zinc-500" />
      </div>

      {/* HITL 경고 배너 */}
      {stats.hitl_pending > 0 && (
        <Link href="/hitl">
          <div className="rounded-lg border border-yellow-700 bg-yellow-950/30 px-4 py-3 text-sm text-yellow-300 hover:bg-yellow-950/50 transition-colors cursor-pointer">
            HITL 대기 {stats.hitl_pending}건 — 클릭해서 승인/거절하세요 →
          </div>
        </Link>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* 액션별 */}
        <Section title="액션별 처리 현황">
          {Object.entries(stats.by_action).map(([action, count]) => (
            <Row key={action} label={ACTION_LABEL[action] ?? action} value={count} total={stats.total} />
          ))}
        </Section>

        {/* 카테고리별 */}
        <Section title="카테고리별 분류">
          {Object.entries(stats.by_category).map(([cat, count]) => (
            <Row key={cat} label={cat} value={count} total={stats.total} labelClass={CATEGORY_COLOR[cat]} />
          ))}
        </Section>
      </div>

      {/* 최근 이메일 미리보기 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-zinc-500">최근 처리 이메일</p>
          <Link href="/emails" className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors">
            전체 보기 →
          </Link>
        </div>
        <div className="rounded-lg border border-zinc-800 overflow-hidden">
          {recentEmails.length === 0 ? (
            <p className="px-4 py-6 text-center text-zinc-700 text-xs">처리된 이메일이 없습니다.</p>
          ) : (
            recentEmails.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/50 last:border-0 hover:bg-zinc-900/40 transition-colors"
              >
                <span className={`text-[10px] w-16 shrink-0 ${ACTION_COLOR[e.action] ?? "text-zinc-500"}`}>
                  {ACTION_LABEL[e.action] ?? e.action}
                </span>
                <span className="text-xs text-zinc-300 truncate flex-1">{e.subject || "—"}</span>
                <span className="text-[10px] text-zinc-600 shrink-0">
                  {new Date(e.created_at).toLocaleString("ko-KR", {
                    month: "2-digit", day: "2-digit",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label, value, color = "text-zinc-100", href,
}: {
  label: string; value: number; color?: string; href?: string;
}) {
  const content = (
    <div className={`rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-4 ${href ? "hover:border-zinc-700 transition-colors cursor-pointer" : ""}`}>
      <p className="text-xs text-zinc-500 mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${color}`}>{value.toLocaleString()}</p>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-4 space-y-2">
      <p className="text-xs text-zinc-500 mb-3">{title}</p>
      {children}
    </div>
  );
}

function Row({
  label, value, total, labelClass = "text-zinc-300",
}: { label: string; value: number; total: number; labelClass?: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className={`text-xs w-28 truncate ${labelClass}`}>{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div className="h-full bg-zinc-500 rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-zinc-500 w-8 text-right">{value}</span>
    </div>
  );
}
