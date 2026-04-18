import Link from "next/link";
import { fetchEmails, EmailLog } from "@/lib/api";

const ACTION_COLOR: Record<string, string> = {
  auto_register: "bg-green-900 text-green-300",
  hitl_required: "bg-yellow-900 text-yellow-300",
  pipeline:      "bg-yellow-900 text-yellow-300",
  skip:          "bg-zinc-800 text-zinc-400",
  archived:      "bg-red-900 text-red-300",
  labeled:       "bg-blue-900 text-blue-300",
  notified:      "bg-purple-900 text-purple-300",
};

const HITL_ACTIONS = new Set(["hitl_required", "pipeline"]);

export default async function EmailsPage() {
  let data;
  try {
    data = await fetchEmails(50, 0);
  } catch {
    return <p className="text-red-400 text-sm mt-10">이메일 로그를 불러올 수 없습니다.</p>;
  }

  const emails: EmailLog[] = data.emails;

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold text-zinc-200">이메일 처리 로그</h1>
      <p className="text-xs text-zinc-500">최근 {emails.length}건</p>

      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-500">
              <th className="text-left px-4 py-2 font-normal">시간</th>
              <th className="text-left px-4 py-2 font-normal">제목</th>
              <th className="text-left px-4 py-2 font-normal">발신자</th>
              <th className="text-left px-4 py-2 font-normal">카테고리</th>
              <th className="text-left px-4 py-2 font-normal">액션</th>
              <th className="text-right px-4 py-2 font-normal">신뢰도</th>
            </tr>
          </thead>
          <tbody>
            {emails.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-zinc-600">
                  처리된 이메일이 없습니다.
                </td>
              </tr>
            )}
            {emails.map((e) => (
              <tr
                key={e.id}
                className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors"
              >
                <td className="px-4 py-2 text-zinc-500 whitespace-nowrap">
                  {new Date(e.created_at).toLocaleString("ko-KR", {
                    month: "2-digit", day: "2-digit",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </td>
                <td className="px-4 py-2 text-zinc-300 max-w-[200px] truncate">{e.subject || "—"}</td>
                <td className="px-4 py-2 text-zinc-500 max-w-[150px] truncate">{e.sender || "—"}</td>
                <td className="px-4 py-2">
                  <span className="text-zinc-400">{e.category}</span>
                </td>
                <td className="px-4 py-2">
                  {HITL_ACTIONS.has(e.action) ? (
                    <Link href="/hitl">
                      <span className={`px-2 py-0.5 rounded text-[10px] cursor-pointer underline underline-offset-2 ${ACTION_COLOR[e.action] ?? "bg-zinc-800 text-zinc-400"}`}>
                        {e.action} ↗
                      </span>
                    </Link>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-[10px] ${ACTION_COLOR[e.action] ?? "bg-zinc-800 text-zinc-400"}`}>
                      {e.action}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 text-right text-zinc-500">
                  {e.confidence != null ? `${Math.round(e.confidence * 100)}%` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
