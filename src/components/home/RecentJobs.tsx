"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Clock3, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, jobLabel } from "@/lib/format";
import { fetchRecentJobs, filterStoredRecentJobs, recentPageSize } from "@/lib/recent-jobs";
import type { JobStatus } from "@/types/job";

type StatusFilter = JobStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "queued", label: "Đang chờ xử lý" },
  { value: "running", label: "Đang xử lý" },
  { value: "completed", label: "Đã hoàn tất" },
  { value: "failed", label: "Thất bại" },
  { value: "rejected", label: "Đã từ chối" },
];

export function RecentJobs() {
  const [searchText, setSearchText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedText(searchText.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const waitingForSearch = searchText.trim() !== debouncedText;
  const params = { text: debouncedText, status, limit: recentPageSize, offset };
  const api = useQuery({
    queryKey: ["recent-jobs", debouncedText, status, offset],
    queryFn: () => fetchRecentJobs(params),
    enabled: !waitingForSearch,
    retry: false,
  });
  const local = useQuery({
    queryKey: ["stored-recent-jobs", debouncedText, status, offset],
    queryFn: async () => filterStoredRecentJobs(params),
    enabled: !waitingForSearch && api.isError,
    retry: false,
  });
  const page = api.isSuccess ? api.data : local.data;
  const jobs = page?.jobs ?? [];
  const hasMore = page?.hasMore ?? false;
  const loading = waitingForSearch || api.isPending || api.isFetching || (api.isError && local.isPending);
  const hasFilters = Boolean(debouncedText) || status !== "all";

  function changeSearch(value: string) {
    setSearchText(value);
    setOffset(0);
  }

  function resetFilters() {
    setSearchText("");
    setDebouncedText("");
    setStatus("all");
    setOffset(0);
  }

  return <section aria-labelledby="recent-jobs-title" className="mx-auto mt-12 max-w-4xl">
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2"><h2 id="recent-jobs-title" className="text-xl font-bold text-slate-900">Các lượt kiểm chứng gần đây</h2><span className="text-xs text-slate-500">Xem các báo cáo mới nhất</span></div>
    <Card className="mb-4 flex flex-col gap-3 p-3 sm:flex-row">
      <div className="relative min-w-0 flex-1"><Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input type="text" inputMode="search" enterKeyHint="search" value={searchText} onChange={(event) => changeSearch(event.target.value)} placeholder="Tìm kiếm theo nội dung nhận định..." aria-label="Tìm kiếm theo nội dung nhận định" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-100" />{searchText && <button type="button" onClick={() => changeSearch("")} aria-label="Xóa từ khóa tìm kiếm" title="Xóa từ khóa tìm kiếm" className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-800"><X size={15} aria-hidden="true" /></button>}</div>
      <div className="sm:w-48"><label htmlFor="recent-status" className="sr-only">Lọc theo trạng thái</label><select id="recent-status" value={status} onChange={(event) => { setStatus(event.target.value as StatusFilter); setOffset(0); }} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-100">{statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
    </Card>
    {api.isError && !loading && <p className="mb-3 text-xs leading-5 text-slate-500">Không thể tải danh sách từ máy chủ. Đang hiển thị các lượt đã lưu trên thiết bị này.</p>}
    {loading ? <div role="status" aria-label="Đang tải các lượt kiểm chứng phù hợp" className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-32" /><Skeleton className="h-32" /></div> : jobs.length === 0 ? <Card className="flex flex-col items-center gap-3 p-7 text-center"><p className="text-sm text-slate-500">{hasFilters ? "Không tìm thấy lượt kiểm chứng phù hợp." : offset > 0 ? "Không còn lượt kiểm chứng nào ở trang này." : "Chưa có lượt kiểm chứng nào."}</p>{hasFilters && <Button type="button" variant="secondary" onClick={resetFilters}>Xóa bộ lọc</Button>}</Card> : <div className="grid gap-3 sm:grid-cols-2">{jobs.map((job) => {
      const jobStatus = jobLabel(job.status);
      return <Link key={job.id} href={`/jobs/${encodeURIComponent(job.id)}`} prefetch={false} aria-label={`Mở báo cáo: ${job.claim}`} className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition hover:border-teal-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
        <div className="mb-3 flex items-start justify-between gap-3"><h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-slate-900 group-hover:text-teal-800">{job.claim}</h3><ArrowUpRight size={16} className="shrink-0 text-slate-400 group-hover:text-teal-700" aria-hidden="true" /></div>
        <div className="flex flex-wrap gap-2"><Badge tone="blue">{job.mode === "full" ? "Đầy đủ" : "Chỉ logic"}</Badge><Badge tone={jobStatus.tone}>{jobStatus.label}</Badge></div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13} aria-hidden="true" /> {formatDate(job.created_at)}</p>
      </Link>;
    })}</div>}
    {!loading && (offset > 0 || hasMore) && <div className="mt-4 flex items-center justify-center gap-3"><Button type="button" variant="secondary" disabled={offset === 0} onClick={() => setOffset((current) => Math.max(0, current - recentPageSize))}>Trước</Button><span className="text-xs font-medium text-slate-500">Trang {Math.floor(offset / recentPageSize) + 1}</span><Button type="button" variant="secondary" disabled={!hasMore} onClick={() => setOffset((current) => current + recentPageSize)}>Sau</Button></div>}
  </section>;
}
