import { fetchStats } from "@/lib/api";

const ACTION_LABEL: Record<string, string> = {
  auto_register: "자동 등록",
  hitl_required: "HITL",
  skip: "스킵",
  archived: "스팸 아카이브",
  labeled: "뉴스레터 라벨",
  notified: "Slack 알림",
  pipeline: "파이프라인",
};

const CATEGORY_COLOR: Record<string, string> = {
  calendar:   "text-blue-400",
  spam:       "text-red-400",
  newsletter: "text-yellow-400",
  important:  "text-purple-400",
  other:      "text-zinc-500",
};

export default async function DashboardPage() {
  let stats;
  try {
    stats = await fetchStats();
  } catch {
    return (
      <div className="text-red-400 text-sm mt-10">
        백엔드에 연결할 수 없습니다. <code className="text-zinc-400">NEXT_PUBLIC_API_URL</code> 을 확인하세요.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-lg font-semibold text-zinc-200">대시보드</h1>

      {/* 핵심 지표 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="총 처리 이메일" value={stats.total} />
        <StatCard label="자동 등록" value={stats.by_action["auto_register"] ?? 0} color="text-green-400" />
        <StatCard label="HITL 대기" value={stats.hitl_pending} color="text-yellow-400" />
        <StatCard label="스킵" value={stats.by_action["skip"] ?? 0} color="text-zinc-500" />
      </div>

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
            <Row
              key={cat}
              label={cat}
              value={count}
              total={stats.total}
              labelClass={CATEGORY_COLOR[cat]}
            />
          ))}
        </Section>
      </div>

      {stats.hitl_pending > 0 && (
        <div className="rounded-lg border border-yellow-700 bg-yellow-950/30 px-4 py-3 text-sm text-yellow-300">
          HITL 대기 {stats.hitl_pending}건 —{" "}
          <a href="/hitl" className="underline hover:text-yellow-100">
            승인 대기 페이지에서 처리하세요
          </a>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color = "text-zinc-100" }: { label: string; value: number; color?: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-4">
      <p className="text-xs text-zinc-500 mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${color}`}>{value.toLocaleString()}</p>
    </div>
  );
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
