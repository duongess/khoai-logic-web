import type { Job } from "@/types/job";

const metadataFields = new Set([
  "id", "job_id", "created_at", "updated_at", "started_at", "completed_at",
  "verified_at", "email", "voter_id", "my_vote", "agree_count", "disagree_count",
]);
const reportFields = new Set(["sub_claims", "evidence", "lean_files", "lean_report", "summary", "overall_note", "definitions_and_criteria", "comparison_cases"]);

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
  if (job.result) {
    content.result = withoutMetadata(Object.fromEntries(
      Object.entries(job.result).filter(([key]) => !reportFields.has(key)),
    ));
  }
  if (job.sub_claims) {
    content.sub_claims = withoutMetadata(job.sub_claims.map((item) => Object.fromEntries(
      Object.entries(item).filter(([key]) => key !== "evidence"),
    )));
  }
  if (job.evidence) content.evidence = withoutMetadata(job.evidence);
  if (job.lean_files) content.lean_files = withoutMetadata(job.lean_files);
  if (job.lean_report !== null) content.lean_report = job.lean_report;
  if (job.summary !== null) content.summary = job.summary;
  if (job.overall_note !== null) content.overall_note = job.overall_note;
  if (job.definitions_and_criteria) content.definitions_and_criteria = withoutMetadata(job.definitions_and_criteria);
  if (job.comparison_cases) content.comparison_cases = withoutMetadata(job.comparison_cases);
  return JSON.stringify(content, null, 2);
}
