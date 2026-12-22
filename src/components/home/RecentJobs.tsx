"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, jobLabel } from "@/lib/format";
import { fetchRecentJobs, readRecentJobs } from "@/lib/recent-jobs";

export function RecentJobs() {
  const api = useQuery({ queryKey: ["recent-jobs"], queryFn: fetchRecentJobs, retry: false });
  const local = useQuery({ queryKey: ["stored-recent-jobs"], queryFn: async () => readRecentJobs(), enabled: api.isError, retry: false });
  const jobs = api.data ?? local.data ?? [];
  const loading = api.isPending || (api.isError && local.isPending);

  return <section aria-labelledby="recent-jobs-title" className="mx-auto mt-12 max-w-4xl">
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2"><h2 id="recent-jobs-title" className="text-xl font-bold text-slate-900">Các lượt kiểm chứng gần đây</h2><span className="text-xs text-slate-500">Xem các báo cáo mới nhất</span></div>
    {api.isError && !loading && <p className="mb-3 text-xs leading-5 text-slate-500">Không thể tải danh sách từ máy chủ. Đang hiển thị các lượt đã lưu trên thiết bị này.</p>}
    {loading ? <div role="status" aria-label="Đang tải các lượt kiểm chứng gần đây" className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-32" /><Skeleton className="h-32" /></div> : jobs.length === 0 ? <Card className="p-7 text-center text-sm text-slate-500">Chưa có lượt kiểm chứng nào.</Card> : <div className="grid gap-3 sm:grid-cols-2">{jobs.map((job) => {
      const status = jobLabel(job.status);
      return <Link key={job.id} href={`/jobs/${encodeURIComponent(job.id)}`} prefetch={false} aria-label={`Mở báo cáo: ${job.claim}`} className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition hover:border-teal-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
        <div className="mb-3 flex items-start justify-between gap-3"><h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900 group-hover:text-teal-800">{job.claim}</h3><ArrowUpRight size={16} className="shrink-0 text-slate-400 group-hover:text-teal-700" aria-hidden="true" /></div>
        <div className="flex flex-wrap gap-2"><Badge tone="blue">{job.mode === "full" ? "Đầy đủ" : "Chỉ logic"}</Badge><Badge tone={status.tone}>{status.label}</Badge></div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13} aria-hidden="true" /> {formatDate(job.created_at)}</p>
      </Link>;
    })}</div>}
  </section>;
}
