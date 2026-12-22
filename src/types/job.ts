export type VerificationMode = "full" | "logic_only";
export type JobStatus = "queued" | "running" | "completed" | "failed" | "rejected";
export type LeanVerdict = "PROVED" | "REFUTED" | "GAP" | "SKIPPED";
export type EvidenceStatus = "disabled" | "ok" | "no_results" | "error_429" | "timeout" | "error" | "skipped";
export type JobVote = "agree" | "disagree";

export interface CreateJobInput {
  claim: string;
  mode: VerificationMode;
  email?: string;
}

export interface JobListItem {
  id: string;
  text: string;
  status: JobStatus;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface RecentJob {
  id: string;
  claim: string;
  mode: VerificationMode;
  status: JobStatus;
  created_at: string;
}

export interface EvidenceQueries {
  supporting: string;
  counter: string;
  base_rate: string;
}

export interface EvidenceCandidate {
  title: string;
  url: string;
  snippet: string;
  verified: boolean;
  source: "google_search_grounding" | "supplied_text";
}

export interface Evidence {
  status: EvidenceStatus;
  queries: EvidenceQueries;
  candidates: EvidenceCandidate[];
  error?: string | null;
}

export interface SubClaim {
  id: string;
  text: string;
  quote: string;
  lean_verdict: LeanVerdict;
  axioms_used: string[];
  evidence: Evidence;
  explanation: string;
}

export interface LeanFile {
  path: string;
  sha256: string;
  content: string;
}

export interface VerificationResult {
  job_id: string;
  status: "complete" | "partial";
  reason: string | null;
  sub_claims: SubClaim[];
  lean_files: LeanFile[];
  lean_report: string;
  summary: string;
  overall_note: string;
  verified_at: string;
}

export interface Job {
  id: string;
  claim: string;
  mode: VerificationMode;
  source_urls: string[];
  is_public: boolean;
  status: JobStatus;
  verdict: "complete" | "partial" | null;
  sub_claims: SubClaim[] | null;
  evidence: Record<string, Evidence> | null;
  lean_files: LeanFile[] | null;
  result: VerificationResult | null;
  error: string | null;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
  agree_count?: number;
  disagree_count?: number;
  my_vote?: JobVote | null;
}

export interface VoteJobInput {
  voter_id: string;
  vote: JobVote | null;
  reason?: string | null;
}

export interface VoteJobResult {
  job_id: string;
  agree_count: number;
  disagree_count: number;
  my_vote: JobVote | null;
}

export interface CreatedJob extends Job {
  job_id: string;
}

export interface ApiEnvelope<T> {
  code: number;
  status: "success" | "error";
  messages: string;
  data: T | null;
}
