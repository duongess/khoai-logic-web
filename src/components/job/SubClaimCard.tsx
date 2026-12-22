import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EvidenceList } from "@/components/job/EvidenceList";
import { evidenceLabel, logicLabel } from "@/lib/format";
import type { Evidence, SubClaim, VerificationMode } from "@/types/job";

export function SubClaimCard({ subClaim, evidence: evidenceData, mode, index }: { subClaim: SubClaim; evidence: Evidence; mode: VerificationMode; index: number }) {
  const logic = logicLabel(subClaim.lean_verdict);
  const evidence = evidenceLabel(evidenceData.status);
  return <Card className="p-5 sm:p-6">
    <div className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-700">Ý {index + 1} · {subClaim.id}</div>
    <h3 className="text-lg font-bold leading-7 text-slate-900">{subClaim.text}</h3>
    {subClaim.quote?.trim() && <blockquote className="mt-4 border-l-4 border-teal-300 bg-teal-50/60 py-2 pl-4 pr-3 text-sm italic leading-6 text-slate-700">“{subClaim.quote}”</blockquote>}
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Logic hình thức</p><Badge tone={logic.tone}>{logic.label}</Badge></div>
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Bằng chứng thực tế</p><Badge tone={mode === "logic_only" ? "slate" : evidence.tone}>{mode === "logic_only" ? "Không kiểm tra" : evidence.label}</Badge></div>
    </div>
    {subClaim.explanation?.trim() && <div className="mt-5"><h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Giải thích</h4><p className="whitespace-pre-line text-sm leading-7 text-slate-700">{subClaim.explanation}</p></div>}
    <EvidenceList evidence={evidenceData} logicOnly={mode === "logic_only"} />
  </Card>;
}
