import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { getDomain, safeSourceUrl } from "@/lib/format";
import type { ComparisonCase, Job } from "@/types/job";

function SourceLink({ url }: { url: string }) {
  const safeUrl = safeSourceUrl(url);
  return safeUrl ? <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-teal-700 underline underline-offset-2 hover:text-teal-900">{getDomain(url)} <ArrowUpRight size={13} aria-hidden="true" /></a> : <span className="break-all text-slate-500">{url}</span>;
}

function Cases({ title, cases }: { title: string; cases: ComparisonCase[] }) {
  if (!cases.length) return null;
  return <div><h3 className="mb-3 text-base font-bold text-slate-900">{title}</h3><div className="space-y-3">{cases.map((item, index) => <div key={`${item.entity}-${item.url}-${index}`} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><h4 className="font-semibold text-slate-900">{item.entity}</h4><p className="mt-1 text-sm leading-6 text-slate-600">{item.reason}</p><div className="mt-2 text-xs"><SourceLink url={item.url} /></div></div>)}</div></div>;
}

export function ReferenceFrame({ job }: { job: Job }) {
  const definitions = job.definitions_and_criteria ?? [];
  const positive = job.comparison_cases?.positive ?? [];
  const negative = job.comparison_cases?.negative ?? [];
  if (!definitions.length && !positive.length && !negative.length) return null;

  return <section aria-labelledby="reference-frame-title" className="mt-8"><h2 id="reference-frame-title" className="mb-4 text-xl font-bold text-slate-900">Hệ quy chiếu &amp; đối chiếu</h2><Card className="space-y-6 p-5 sm:p-6">
    {definitions.map((item, index) => <div key={`${item.term}-${index}`}><h3 className="text-base font-bold text-slate-900">{item.term}</h3>{item.criteria.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">{item.criteria.map((criterion, criterionIndex) => <li key={`${criterion}-${criterionIndex}`}>{criterion}</li>)}</ul>}{item.sources.length > 0 && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">{item.sources.map((url, urlIndex) => <SourceLink key={`${url}-${urlIndex}`} url={url} />)}</div>}</div>)}
    <div className="grid gap-6 md:grid-cols-2"><Cases title="Trường hợp phù hợp" cases={positive} /><Cases title="Trường hợp đối chiếu không phù hợp" cases={negative} /></div>
  </Card></section>;
}
