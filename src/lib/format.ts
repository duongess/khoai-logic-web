import type { EvidenceStatus, JobStatus, LeanVerdict } from "@/types/job";

export type BadgeTone = "green" | "red" | "amber" | "slate" | "blue";

export function logicLabel(verdict: LeanVerdict): { label: string; tone: BadgeTone } {
  const labels: Record<LeanVerdict, { label: string; tone: BadgeTone }> = {
    PROVED: { label: "Chứng minh hợp lệ", tone: "green" },
    REFUTED: { label: "Bác bỏ logic", tone: "red" },
    GAP: { label: "Khoảng trống / Thiếu dữ liệu", tone: "amber" },
    SKIPPED: { label: "Không áp dụng Lean", tone: "slate" },
  };
  return labels[verdict];
}

export function evidenceLabel(status: EvidenceStatus): { label: string; tone: BadgeTone } {
  const labels: Record<EvidenceStatus, { label: string; tone: BadgeTone }> = {
    ok: { label: "Có nguồn", tone: "green" },
    no_results: { label: "Chưa tìm thấy", tone: "amber" },
    disabled: { label: "Chưa bật tìm kiếm", tone: "slate" },
    skipped: { label: "Không kiểm tra", tone: "slate" },
    error_429: { label: "Nguồn đang giới hạn", tone: "amber" },
    timeout: { label: "Tìm kiếm quá thời gian", tone: "amber" },
    error: { label: "Không thể tìm kiếm", tone: "red" },
  };
  return labels[status];
}

export function jobLabel(status: JobStatus): { label: string; tone: BadgeTone } {
  const labels: Record<JobStatus, { label: string; tone: BadgeTone }> = {
    queued: { label: "Đang chờ xử lý", tone: "slate" },
    running: { label: "Đang kiểm chứng", tone: "blue" },
    completed: { label: "Đã hoàn tất", tone: "green" },
    failed: { label: "Xử lý thất bại", tone: "red" },
    rejected: { label: "Đã từ chối", tone: "red" },
  };
  return labels[status];
}

export function formatDate(value: string | null): string {
  if (!value) return "Chưa có";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Không rõ thời gian";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(date);
}

export function getDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "Nguồn không rõ";
  }
}

export function safeSourceUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && !parsed.username && !parsed.password ? parsed.href : null;
  } catch {
    return null;
  }
}
