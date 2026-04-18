/**
 * 백엔드 API 클라이언트.
 * 모든 fetch 호출은 여기서 — 컴포넌트는 이 함수만 호출.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const API_KEY  = process.env.API_KEY ?? "";

function headers(): HeadersInit {
  return API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {};
}

export interface EmailLog {
  id: number;
  email_id: string;
  subject: string;
  sender: string;
  category: string;
  action: string;
  confidence: number | null;
  created_at: string;
}

export interface HitlEntry {
  slack_ts: string;
  thread_id: string;
  email_id: string;
  subject: string;
  sender: string;
  created_at: string;
}

export interface Stats {
  total: number;
  by_action: Record<string, number>;
  by_category: Record<string, number>;
  hitl_pending: number;
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${BASE_URL}/api/stats`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error("stats fetch failed");
  return res.json();
}

export async function fetchEmails(limit = 50, offset = 0): Promise<{ emails: EmailLog[] }> {
  const res = await fetch(`${BASE_URL}/api/emails?limit=${limit}&offset=${offset}`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("emails fetch failed");
  return res.json();
}

export async function fetchHitl(): Promise<{ pending: HitlEntry[] }> {
  const res = await fetch(`${BASE_URL}/api/hitl`, { headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error("hitl fetch failed");
  return res.json();
}

export async function approveHitl(slackTs: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/hitl/${encodeURIComponent(slackTs)}/approve`, {
    method: "POST",
    headers: headers(),
  });
  if (!res.ok) throw new Error("approve failed");
}

export async function rejectHitl(slackTs: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/hitl/${encodeURIComponent(slackTs)}/reject`, {
    method: "POST",
    headers: headers(),
  });
  if (!res.ok) throw new Error("reject failed");
}
