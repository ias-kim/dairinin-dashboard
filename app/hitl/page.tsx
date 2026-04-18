import { fetchHitl } from "@/lib/api";
import HitlList from "./HitlList";

export default async function HitlPage() {
  let data;
  try {
    data = await fetchHitl();
  } catch {
    return <p className="text-red-400 text-sm mt-10">HITL 목록을 불러올 수 없습니다.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-zinc-200">승인 대기</h1>
        <span className="text-xs text-zinc-500">{data.pending.length}건</span>
      </div>
      <p className="text-xs text-zinc-600">
        AI 신뢰도가 낮거나 일정 충돌이 있어 사람의 확인이 필요한 이메일입니다.
      </p>
      <HitlList initial={data.pending} />
    </div>
  );
}
