import type { Job } from "@/types/job";

const metadataFields = new Set([
  "id", "job_id", "created_at", "updated_at", "started_at", "completed_at",
  "verified_at", "email", "voter_id", "my_vote", "agree_count", "disagree_count",
]);

function withoutMetadata(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutMetadata);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !metadataFields.has(key))
        .map(([key, item]) => [key, withoutMetadata(item)]),
    );
  }
  return value;
}

export function jobJsonForCopy(job: Job): string {
  const content: Record<string, unknown> = {
    claim: job.claim,
    mode: job.mode,
    status: job.status,
  };
  if (job.result) content.result = withoutMetadata(job.result);
  if (job.sub_claims) content.sub_claims = withoutMetadata(job.sub_claims);
  if (job.evidence) content.evidence = withoutMetadata(job.evidence);
  if (job.lean_files) content.lean_files = withoutMetadata(job.lean_files);
  return JSON.stringify(content, null, 2);
}
