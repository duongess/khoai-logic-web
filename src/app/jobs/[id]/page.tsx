"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CircleAlert, LoaderCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { JobHeader } from "@/components/job/JobHeader";
import { JobSummaryCards } from "@/components/job/JobSummaryCards";
import { OverallNote } from "@/components/job/OverallNote";
import { SubClaimCard } from "@/components/job/SubClaimCard";
import { TechnicalTabs } from "@/components/job/TechnicalTabs";
import { JobFeedback } from "@/components/job/JobFeedback";
import { ReferenceFrame } from "@/components/job/ReferenceFrame";
import { getJob } from "@/lib/api";
import { saveRecentJob } from "@/lib/recent-jobs";
import { getOrCreateVoterId } from "@/lib/voter";
import type { Evidence } from "@/types/job";

const missingEvidence: Evidence = {
  status: "skipped", queries: { supporting: "", counter: "", base_rate: "" }, candidates: [],
};

function JobSkeleton({ running = false }: { running?: boolean }) {
  return <div role="status" aria-label={running ? "Đang xử lý nhận định" : "Đang tải báo cáo"} className="space-y-6"><p className="flex items-center gap-2 text-sm font-medium text-teal-800"><LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> {running ? "Đang phân tích nhận định và chuẩn bị báo cáo..." : "Đang tải báo cáo kiểm chứng..."}</p><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-28" />)}</div><Skeleton className="h-36" /><Skeleton className="h-60" /></div>;
}

export default function JobPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [voterId] = useState<string | null>(getOrCreateVoterId);
  const query = useQuery({
    queryKey: ["job", id, voterId],
    queryFn: () => getJob(id, voterId ?? undefined),
    enabled: Boolean(id),
    refetchInterval: (current) => current.state.status === "error" || (current.state.data && ["completed", "failed", "rejected"].includes(current.state.data.status)) ? false : 3000,
  });
  const job = query.data;
  useEffect(() => {
    if (job) saveRecentJob({ id: job.id, claim: job.claim, mode: job.mode, status: job.status, created_at: job.created_at });
  }, [job]);
  const subClaims = job?.sub_claims ?? [];
  const files = job?.lean_files ?? [];

  return <main className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
    <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal-800"><ArrowLeft size={16} aria-hidden="true" /> Kiểm chứng nhận định khác</Link>
    {query.isPending && <JobSkeleton />}
    {query.isError && <Card className="p-6"><div className="mb-3 flex items-center gap-2 text-rose-700"><CircleAlert size={20} aria-hidden="true" /><h1 className="text-lg font-bold">Không thể tải báo cáo</h1></div><p role="alert" className="text-sm leading-6 text-slate-600">{query.error instanceof Error ? query.error.message : "Không thể kết nối với máy chủ. Vui lòng thử lại."}</p><Button type="button" variant="secondary" className="mt-5" onClick={() => query.refetch()}>Thử lại</Button></Card>}
    {job && <>
      <JobHeader job={job} />
      {(job.status === "queued" || job.status === "running") && <><div className="mb-6 rounded-xl border border-sky-200 bg-sky-50 px-5 py-4 text-sm leading-6 text-sky-900">{job.status === "queued" ? "Yêu cầu đã được ghi nhận và đang chờ xử lý. Trang này sẽ tự cập nhật khi có kết quả." : "Hệ thống đang kiểm chứng. Trang này sẽ tự cập nhật khi báo cáo sẵn sàng."}</div><JobSkeleton running /></>}
      {(job.status === "failed" || job.status === "rejected") && <Card className="p-6"><div className="mb-2 flex items-center gap-2 text-rose-700"><CircleAlert size={20} aria-hidden="true" /><h2 className="font-bold">{job.status === "rejected" ? "Yêu cầu đã bị từ chối" : "Lượt kiểm chứng thất bại"}</h2></div><p className="text-sm leading-6 text-slate-600">{job.status === "rejected" ? "Yêu cầu này không được xử lý. Bạn có thể gửi một nhận định khác." : "Chưa thể tạo báo cáo cho nhận định này. Vui lòng thử lại sau."}</p></Card>}
      {job.status === "completed" && <>
        <JobSummaryCards job={job} />
        <OverallNote note={job.overall_note ?? ""} />
        <ReferenceFrame job={job} />
        <section aria-labelledby="subclaims-title"><div className="mb-4 flex flex-wrap items-baseline justify-between gap-2"><h2 id="subclaims-title" className="text-xl font-bold text-slate-900">Phân tích từng ý</h2><span className="text-xs text-slate-500">Logic và bằng chứng được đánh giá riêng</span></div>{subClaims.length ? <div className="space-y-4">{subClaims.map((item, index) => <SubClaimCard key={`${item.id}-${index}`} subClaim={item} evidence={job.evidence?.[item.id] ?? missingEvidence} mode={job.mode} index={index} />)}</div> : <Card className="p-6 text-sm text-slate-500">Báo cáo chưa có ý nhỏ để hiển thị.</Card>}</section>
        <TechnicalTabs summary={job.summary ?? ""} files={files} subClaims={subClaims} />
        <JobFeedback key={job.id} job={job} voterId={voterId ?? null} />
      </>}
    </>}
  </main>;
}
