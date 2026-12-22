"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { voteJob } from "@/lib/api";
import type { Job, JobVote, VoteJobInput } from "@/types/job";

const disagreeReasons = ["Tách ý sai", "Nguồn chưa đủ", "Logic Lean chưa hợp lý"];

export function JobFeedback({ job, voterId }: { job: Job; voterId: string | null }) {
  const queryClient = useQueryClient();
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: (input: VoteJobInput) => voteJob(job.id, input),
    onSuccess: (result, input) => {
      queryClient.setQueryData<Job>(["job", job.id, voterId], (current) => current && {
        ...current,
        agree_count: result.agree_count,
        disagree_count: result.disagree_count,
        my_vote: result.my_vote,
      });
      setSelectedReason(input.vote === "disagree" ? input.reason ?? null : null);
    },
  });

  function submitVote(vote: JobVote | null, reason: string | null = null) {
    if (!voterId || mutation.isPending) return;
    mutation.mutate({ voter_id: voterId, vote, reason });
  }

  const activeVote = job.my_vote ?? null;
  const disabled = !voterId || mutation.isPending;
  const buttonBase = "inline-flex min-w-36 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60";

  return <section aria-labelledby="job-feedback-title" className="mt-10 border-t border-slate-200 pt-8">
    <Card className="p-5 sm:p-6">
      <h2 id="job-feedback-title" className="text-lg font-bold text-slate-900">Bạn thấy kết quả phân tích này thế nào?</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">Đánh giá này dành cho báo cáo phân tích, không phải nhận định gốc.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" aria-pressed={activeVote === "agree"} disabled={disabled}
          onClick={() => submitVote(activeVote === "agree" ? null : "agree")}
          className={`${buttonBase} ${activeVote === "agree" ? "border-teal-700 bg-teal-50 text-teal-900" : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50"}`}>
          <ThumbsUp size={17} aria-hidden="true" /> Đồng tình <span className="tabular-nums">{job.agree_count ?? 0}</span>
        </button>
        <button type="button" aria-pressed={activeVote === "disagree"} disabled={disabled}
          onClick={() => submitVote(activeVote === "disagree" ? null : "disagree")}
          className={`${buttonBase} ${activeVote === "disagree" ? "border-rose-500 bg-rose-50 text-rose-900" : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50"}`}>
          <ThumbsDown size={17} aria-hidden="true" /> Không đồng tình <span className="tabular-nums">{job.disagree_count ?? 0}</span>
        </button>
      </div>
      {activeVote === "disagree" && <div className="mt-4">
        <p className="mb-2 text-xs font-medium text-slate-600">Bạn có thể chọn thêm lý do:</p>
        <div className="flex flex-wrap gap-2">
          {disagreeReasons.map((reason) => <button key={reason} type="button" disabled={disabled}
            aria-pressed={selectedReason === reason} onClick={() => submitVote("disagree", reason)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 ${selectedReason === reason ? "border-rose-500 bg-rose-50 text-rose-900" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
            {reason}
          </button>)}
        </div>
      </div>}
      {!voterId && <p role="status" className="mt-4 text-sm text-slate-600">Trình duyệt không lưu được mã đánh giá. Vui lòng bật bộ nhớ trình duyệt để bình chọn.</p>}
      {mutation.isPending && <p role="status" className="mt-4 text-sm text-slate-600">Đang lưu đánh giá...</p>}
      {mutation.isError && <p role="alert" className="mt-4 text-sm text-rose-700">Chưa thể lưu đánh giá. Vui lòng thử lại.</p>}
    </Card>
  </section>;
}
