import type { ApiEnvelope, CreateJobInput, CreatedJob, Job, JobListItem, VoteJobInput, VoteJobResult } from "@/types/job";

const proxyPath = "/api/verification";

async function readResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    if (response.status === 404) throw new Error("Không tìm thấy lượt kiểm chứng này.");
    if (response.status === 422) throw new Error("Nhận định không hợp lệ. Vui lòng kiểm tra nội dung và thử lại.");
    if (response.status >= 500) throw new Error("Máy chủ kiểm chứng đang gặp sự cố. Vui lòng thử lại sau.");
    throw new Error("Không thể hoàn tất yêu cầu. Vui lòng thử lại.");
  }
  let envelope: ApiEnvelope<T>;
  try {
    envelope = await response.json() as ApiEnvelope<T>;
  } catch {
    throw new Error("Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.");
  }
  if (envelope.status !== "success" || !envelope.data) {
    throw new Error("Máy chủ chưa trả về dữ liệu kiểm chứng. Vui lòng thử lại.");
  }
  return envelope.data;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(path, { cache: "no-store", ...options });
    return await readResponse<T>(response);
  } catch (error) {
    if (error instanceof TypeError) throw new Error("Không thể kết nối với máy chủ kiểm chứng. Vui lòng kiểm tra kết nối và thử lại.");
    throw error;
  }
}

export function createJob(input: CreateJobInput): Promise<CreatedJob> {
  const email = input.email?.trim();
  return request<CreatedJob>(proxyPath, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ claim: input.claim, mode: input.mode, ...(email ? { email } : {}), ...(input.source_urls?.length ? { source_urls: input.source_urls } : {}) }),
  });
}

export interface JobListParams {
  text?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

export function listJobs(params: JobListParams = {}): Promise<JobListItem[]> {
  const query = new URLSearchParams();
  const text = params.text?.trim();
  const status = params.status?.trim();
  if (text) query.set("text", text);
  if (status && status !== "all") query.set("status", status);
  if (params.limit !== undefined) query.set("limit", String(params.limit));
  if (params.offset !== undefined) query.set("offset", String(params.offset));
  const search = query.toString();
  return request<JobListItem[]>(`/api/recent-verifications${search ? `?${search}` : ""}`);
}

export function getJob(id: string, voterId?: string): Promise<Job> {
  const query = voterId ? `?${new URLSearchParams({ voter_id: voterId })}` : "";
  return request<Job>(`${proxyPath}/${encodeURIComponent(id)}${query}`);
}

export function voteJob(id: string, input: VoteJobInput): Promise<VoteJobResult> {
  return request<VoteJobResult>(`${proxyPath}/${encodeURIComponent(id)}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
