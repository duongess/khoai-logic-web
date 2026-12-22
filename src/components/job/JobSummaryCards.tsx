import { BookOpenCheck, FileCode2, Layers3, SearchX } from "lucide-react";
import type { Job } from "@/types/job";

export function JobSummaryCards({ job }: { job: Job }) {
  const subClaims = job.result?.sub_claims ?? job.sub_claims ?? [];
  const sources = new Set(subClaims.flatMap((item) => item.evidence?.candidates ?? []).map((item) => item.url));
  const cards = [
    { label: "Ý nhỏ", value: subClaims.length, icon: Layers3 },
    { label: "Có kiểm tra Lean", value: subClaims.filter((item) => item.lean_verdict !== "SKIPPED").length, icon: FileCode2 },
    { label: "Không áp dụng Lean", value: subClaims.filter((item) => item.lean_verdict === "SKIPPED").length, icon: SearchX },
    { label: "Nguồn được dẫn", value: sources.size, icon: BookOpenCheck },
  ];
  return <section aria-label="Tổng quan kết quả" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-800"><Icon size={17} aria-hidden="true" /></div><div className="text-2xl font-bold text-slate-900">{value}</div><div className="mt-1 text-xs font-medium text-slate-500">{label}</div></div>)}</section>;
}
