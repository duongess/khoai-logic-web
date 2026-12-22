import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { evidenceLabel, getDomain, safeSourceUrl } from "@/lib/format";
import type { Evidence } from "@/types/job";

export function EvidenceList({ evidence, logicOnly }: { evidence: Evidence; logicOnly: boolean }) {
  const candidates = evidence.candidates ?? [];
  const queries = evidence.queries;
  const queryRows = [
    { label: "Ủng hộ", value: queries?.supporting },
    { label: "Phản biện", value: queries?.counter },
    { label: "Tỷ lệ nền", value: queries?.base_rate },
  ].filter((row) => row.value?.trim());

  return <div className="mt-5 border-t border-slate-100 pt-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold text-slate-900">Nguồn tham khảo</h4><span className="text-xs text-slate-500">{candidates.length} nguồn</span></div>
    {logicOnly ? <p className="mt-2 text-sm leading-6 text-slate-500">Chế độ này không tìm kiếm bằng chứng thực tế.</p> : <>
      <details className="group mt-3 rounded-xl border border-slate-200 bg-slate-50/60">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-semibold text-teal-900 marker:hidden [&::-webkit-details-marker]:hidden"><span>Xem nguồn tham khảo ({candidates.length})</span><ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" /></summary>
        <div className="space-y-2 border-t border-slate-200 p-3">
          {candidates.length === 0 ? <p className="px-1 py-2 text-sm text-slate-500">{evidenceLabel(evidence.status).label}. Chưa có nguồn để hiển thị.</p> : candidates.map((candidate, index) => {
            const url = safeSourceUrl(candidate.url);
            const content = <><div className="mb-2 flex flex-wrap items-start justify-between gap-2"><strong className="min-w-0 flex-1 text-sm leading-5 text-slate-900">{candidate.title || "Nguồn không có tiêu đề"}</strong><Badge tone={candidate.verified ? "green" : "slate"}>{candidate.verified ? "Đã xác minh" : "Chưa xác minh"}</Badge></div><div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-teal-700">{getDomain(candidate.url)}{url && <ArrowUpRight size={13} aria-hidden="true" />}</div>{candidate.snippet && <p className="text-sm leading-6 text-slate-600">{candidate.snippet}</p>}</>;
            return url ? <a key={`${candidate.url}-${index}`} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Mở nguồn ${candidate.title || getDomain(candidate.url)} trong thẻ mới`} className="block rounded-lg border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm">{content}</a> : <div key={`${candidate.url}-${index}`} className="rounded-lg border border-slate-200 bg-white p-4">{content}</div>;
          })}
        </div>
      </details>
      {queryRows.length > 0 && <details className="group mt-2 rounded-xl border border-slate-200 bg-white"><summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-xs font-semibold text-slate-600 marker:hidden [&::-webkit-details-marker]:hidden"><Search size={14} aria-hidden="true" /> Xem từ khóa tìm kiếm <ChevronDown size={14} className="ml-auto transition-transform group-open:rotate-180" aria-hidden="true" /></summary><dl className="space-y-2 border-t border-slate-100 px-4 py-3">{queryRows.map((row) => <div key={row.label} className="grid gap-1 text-xs sm:grid-cols-[90px_1fr]"><dt className="font-semibold text-slate-500">{row.label}</dt><dd className="break-words text-slate-700">{row.value}</dd></div>)}</dl></details>}
    </>}
  </div>;
}
