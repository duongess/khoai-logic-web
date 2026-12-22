"use client";

import { useState } from "react";
import { Check, Copy, FileCode2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Markdown } from "@/components/ui/Markdown";
import type { LeanFile, SubClaim } from "@/types/job";

function CodeFile({ file }: { file: LeanFile }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }
  return <div className="overflow-hidden rounded-xl border border-slate-200"><div className="flex items-center justify-between gap-2 bg-slate-100 px-4 py-3"><span className="flex min-w-0 items-center gap-2 truncate text-xs font-semibold text-slate-700"><FileCode2 size={15} aria-hidden="true" /> {file.path}</span><Button type="button" variant="secondary" onClick={copy} className="!px-2.5 !py-1.5 !text-xs">{copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{copied ? "Đã sao chép" : "Sao chép"}</Button></div><pre className="max-h-[520px] overflow-auto bg-slate-950 p-4 text-xs leading-6 text-slate-100"><code>{file.content}</code></pre>{copyError && <p role="alert" className="px-4 py-2 text-xs text-rose-700">Không thể sao chép. Vui lòng chọn và sao chép mã thủ công.</p>}</div>;
}

export function TechnicalTabs({ summary, files, subClaims }: { summary: string; files: LeanFile[]; subClaims: SubClaim[] }) {
  const [tab, setTab] = useState<"summary" | "lean">("summary");
  const axioms = [...new Set(subClaims.flatMap((item) => item.axioms_used ?? []))];
  const preferred = ["Defs.lean", "Proof.lean"];
  const ordered = files.filter((file) => file.content.trim() !== "").sort((a, b) => {
    const aIndex = preferred.findIndex((name) => a.path.endsWith(name));
    const bIndex = preferred.findIndex((name) => b.path.endsWith(name));
    return (aIndex < 0 ? 99 : aIndex) - (bIndex < 0 ? 99 : bIndex);
  });
  return <section aria-labelledby="technical-title" className="mt-10"><h2 id="technical-title" className="mb-4 text-xl font-bold text-slate-900">Chi tiết kỹ thuật</h2><Card className="overflow-hidden"><div role="tablist" aria-label="Nội dung chi tiết" className="flex border-b border-slate-200 px-3 sm:px-5"><button id="tab-summary" type="button" role="tab" aria-selected={tab === "summary"} aria-controls="panel-summary" onClick={() => setTab("summary")} className={`border-b-2 px-4 py-4 text-sm font-semibold ${tab === "summary" ? "border-teal-700 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}>Tóm tắt chi tiết</button><button id="tab-lean" type="button" role="tab" aria-selected={tab === "lean"} aria-controls="panel-lean" onClick={() => setTab("lean")} className={`border-b-2 px-4 py-4 text-sm font-semibold ${tab === "lean" ? "border-teal-700 text-teal-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}>Mã nguồn Lean 4</button></div>
    <div id="panel-summary" role="tabpanel" aria-labelledby="tab-summary" hidden={tab !== "summary"} className="p-5 sm:p-6">{summary.trim() ? <Markdown>{summary}</Markdown> : <p className="text-sm text-slate-500">Chưa có tóm tắt chi tiết.</p>}</div>
    <div id="panel-lean" role="tabpanel" aria-labelledby="tab-lean" hidden={tab !== "lean"} className="space-y-5 p-5 sm:p-6">{ordered.length ? <><div><h3 className="mb-2 text-sm font-bold text-slate-800">Tiên đề phụ được sử dụng</h3><div className="flex flex-wrap gap-2">{axioms.length ? axioms.map((axiom) => <Badge key={axiom} tone="amber">{axiom}</Badge>) : <span className="text-sm text-slate-500">Không dùng tiên đề phụ</span>}</div></div>{ordered.map((file) => <CodeFile key={file.path} file={file} />)}</> : <p className="text-sm text-slate-500">Không có mã nguồn Lean 4 được tạo cho nhận định này.</p>}</div>
  </Card></section>;
}
