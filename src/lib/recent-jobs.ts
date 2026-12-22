import { getJob, listJobs, type JobListParams } from "@/lib/api";
import type { JobStatus, RecentJob, VerificationMode } from "@/types/job";

const storageKey = "khoai-logic-recent-jobs";
export const recentPageSize = 8;
const maxRecentJobs = 50;
const modes: VerificationMode[] = ["full", "logic_only"];
const statuses: JobStatus[] = ["queued", "running", "completed", "failed", "rejected"];

function isRecentJob(value: unknown): value is RecentJob {
  if (!value || typeof value !== "object") return false;
  const job = value as Partial<RecentJob>;
  return typeof job.id === "string" && job.id.length > 0
    && typeof job.claim === "string" && job.claim.length > 0
    && modes.includes(job.mode as VerificationMode)
    && statuses.includes(job.status as JobStatus)
    && typeof job.created_at === "string" && !Number.isNaN(Date.parse(job.created_at));
}

export function readRecentJobs(): RecentJob[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value)
      ? value.filter(isRecentJob).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, maxRecentJobs)
      : [];
  } catch {
    return [];
  }
}

export function saveRecentJob(job: RecentJob): void {
  if (typeof window === "undefined" || !isRecentJob(job)) return;
  try {
    const jobs = [job, ...readRecentJobs().filter((item) => item.id !== job.id)]
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
      .slice(0, maxRecentJobs);
    window.localStorage.setItem(storageKey, JSON.stringify(jobs));
  } catch {
    // Storage may be unavailable or full; the API remains the primary source.
  }
}

export interface RecentJobPage {
  jobs: RecentJob[];
  hasMore: boolean;
}

function normalizeSearchText(value: string): string {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

export function filterStoredRecentJobs(params: JobListParams = {}): RecentJobPage {
  const limit = params.limit ?? recentPageSize;
  const offset = params.offset ?? 0;
  const text = normalizeSearchText(params.text?.trim() ?? "");
  const status = params.status && params.status !== "all" ? params.status : null;
  const matches = readRecentJobs().filter((job) => (!text || normalizeSearchText(job.claim).includes(text)) && (!status || job.status === status));
  return { jobs: matches.slice(offset, offset + limit), hasMore: matches.length > offset + limit };
}

export async function fetchRecentJobs(params: JobListParams = {}): Promise<RecentJobPage> {
  const limit = params.limit ?? recentPageSize;
  const items = await listJobs({ ...params, limit: limit + 1 });
  const pageItems = items.slice(0, limit);
  const stored = new Map(readRecentJobs().map((job) => [job.id, job]));
  const jobs = await Promise.all(pageItems.map(async (item) => {
    const mode = stored.get(item.id)?.mode ?? (await getJob(item.id)).mode;
    return { id: item.id, claim: item.text, mode, status: item.status, created_at: item.created_at };
  }));
  return { jobs, hasMore: items.length > limit };
}
