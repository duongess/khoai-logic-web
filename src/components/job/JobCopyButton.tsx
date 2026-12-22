"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { jobJsonForCopy } from "@/lib/job-export";
import type { Job } from "@/types/job";

type CopyState = "idle" | "copied" | "error";

export function JobCopyButton({ job }: { job: Job }) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timeout = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(timeout);
  }, [state]);

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(jobJsonForCopy(job));
      setState("copied");
    } catch {
      setState("error");
    }
  }

  return <div className="flex flex-col items-start gap-1 sm:items-end">
    <Button type="button" variant="secondary" onClick={copyJson} className="shrink-0">
      {state === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      <span aria-live="polite">{state === "copied" ? "Đã sao chép" : "Sao chép JSON"}</span>
    </Button>
    {state === "error" && <span role="alert" className="text-xs text-rose-700">Không thể sao chép. Vui lòng thử lại.</span>}
  </div>;
}
