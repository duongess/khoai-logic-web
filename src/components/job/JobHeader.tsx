import { Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { JobCopyButton } from "@/components/job/JobCopyButton";
import { formatDate, jobLabel } from "@/lib/format";
import type { Job } from "@/types/job";

export function JobHeader({ job }: { job: Job }) {
  const status = jobLabel(job.status);
  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3"><div className="flex flex-wrap items-center gap-3"><span className="text-xs font-bold uppercase tracking-[.16em] text-teal-800">Báo cáo kiểm chứng</span><Badge tone={status.tone}>{status.label}</Badge></div><JobCopyButton job={job} /></div>
      <h1 className="max-w-4xl text-2xl font-bold leading-snug tracking-tight text-slate-900 sm:text-3xl">{job.claim}</h1>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500"><span className="flex items-center gap-1.5"><Clock3 size={14} aria-hidden="true" /> Tạo lúc {formatDate(job.created_at)}</span>{job.completed_at && <span>Hoàn tất lúc {formatDate(job.completed_at)}</span>}<span>{job.mode === "full" ? "Kiểm chứng đầy đủ" : "Chỉ kiểm tra logic"}</span></div>
    </section>
  );
}
