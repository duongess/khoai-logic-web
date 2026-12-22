"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createJob } from "@/lib/api";
import { saveRecentJob } from "@/lib/recent-jobs";
import type { VerificationMode } from "@/types/job";

const examples = [
  "Nếu một thành phố trồng thêm cây xanh thì nhiệt độ trung bình của thành phố đó chắc chắn giảm.",
  "Mọi số chia hết cho 4 đều là số chẵn, nên 28 là số chẵn.",
  "Uống đủ nước mỗi ngày giúp tất cả mọi người tập trung tốt hơn.",
];

const maxSourceUrls = 8;
const urlPattern = /https?:\/\/[^\s<>"'`]+/gi;

function detectUrls(text: string): string[] {
  const urls = new Set<string>();
  for (const match of text.matchAll(urlPattern)) {
    const candidate = match[0].replace(/[.,!?;:)\]}]+$/g, "");
    try {
      const url = new URL(candidate);
      if ((url.protocol === "http:" || url.protocol === "https:") && url.hostname && !url.username && !url.password) {
        urls.add(url.href);
      }
    } catch {
      // Incomplete URLs are ignored while the claim is being edited.
    }
  }
  return [...urls];
}

export function ClaimForm() {
  const router = useRouter();
  const [claim, setClaim] = useState("");
  const [mode, setMode] = useState<VerificationMode>("full");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [removedUrls, setRemovedUrls] = useState<string[]>([]);
  const detectedUrls = useMemo(() => detectUrls(claim), [claim]);
  const sourceUrls = detectedUrls.filter((url) => !removedUrls.includes(url));
  const mutation = useMutation({ mutationFn: createJob, onSuccess: (job) => {
    const id = job.job_id || job.id;
    saveRecentJob({ id, claim: job.claim, mode: job.mode, status: job.status, created_at: job.created_at });
    router.push(`/jobs/${encodeURIComponent(id)}`);
  } });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!claim.trim() || mutation.isPending || sourceUrls.length > maxSourceUrls) return;
    const trimmedEmail = email.trim();
    if (trimmedEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 320)) {
      setEmailError("Địa chỉ email không hợp lệ.");
      return;
    }
    setEmailError(null);
    mutation.mutate({ claim: claim.trim(), mode, ...(trimmedEmail ? { email: trimmedEmail } : {}), ...(sourceUrls.length ? { source_urls: sourceUrls } : {}) });
  }

  function updateClaim(value: string) {
    setClaim(value);
    const nextUrls = detectUrls(value);
    setRemovedUrls((current) => current.filter((url) => nextUrls.includes(url)));
  }

  return (
    <Card className="mx-auto mt-10 max-w-4xl p-5 sm:p-8">
      <form onSubmit={submit} noValidate>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><label htmlFor="claim" className="text-base font-semibold text-slate-900">Nhận định cần kiểm chứng</label><span className="text-xs text-slate-500">Tối đa 10.000 ký tự</span></div>
        <textarea id="claim" value={claim} onChange={(event) => updateClaim(event.target.value)} maxLength={10000} required rows={6} placeholder="Nhập một nhận định hoặc lập luận bạn muốn kiểm chứng..." className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-base leading-7 text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-3 focus:ring-teal-100" />
        {sourceUrls.length > 0 && <div className="mt-2">
          <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <summary className="cursor-pointer font-medium">Đường dẫn liên quan đã nhận diện ({sourceUrls.length})</summary>
            <ul className="mt-3 flex flex-wrap gap-2">
              {sourceUrls.map((url) => <li key={url} className="flex max-w-full items-center gap-1 rounded-full border border-teal-200 bg-white py-1 pl-3 pr-1 text-xs text-teal-900">
                <span className="max-w-52 truncate sm:max-w-72" title={url}>{url.replace(/^https?:\/\//, "")}</span>
                <button type="button" onClick={() => setRemovedUrls((current) => [...current, url])} aria-label={`Bỏ đường dẫn ${url}`} className="flex size-6 shrink-0 items-center justify-center rounded-full text-base leading-none hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600">×</button>
              </li>)}
            </ul>
          </details>
          {sourceUrls.length > maxSourceUrls && <p role="alert" className="mt-2 text-xs text-rose-700">Chỉ gửi tối đa 8 đường dẫn. Hãy bỏ bớt đường dẫn để tiếp tục.</p>}
        </div>}
        <div className="mt-5"><p id="mode-label" className="mb-2 text-sm font-semibold text-slate-800">Chế độ kiểm chứng</p><div role="group" aria-labelledby="mode-label" className="inline-flex w-full rounded-xl border border-slate-200 bg-slate-100 p-1 sm:w-auto">
          <button type="button" aria-pressed={mode === "full"} onClick={() => setMode("full")} className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${mode === "full" ? "bg-white text-teal-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>Kiểm chứng đầy đủ</button>
          <button type="button" aria-pressed={mode === "logic_only"} onClick={() => setMode("logic_only")} className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${mode === "logic_only" ? "bg-white text-teal-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>Chỉ kiểm tra logic</button>
        </div><p className="mt-2 text-xs leading-5 text-slate-500">{mode === "full" ? "Kiểm tra suy luận và tìm nguồn để đối chiếu các ý thực tế." : "Tập trung vào suy luận; phần tìm kiếm bằng chứng sẽ được bỏ qua."}</p></div>
        <div className="mt-6"><label htmlFor="notification-email" className="mb-2 block text-sm font-semibold text-slate-800">Email nhận thông báo (tùy chọn)</label><input id="notification-email" name="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setEmailError(null); }} maxLength={320} placeholder="name@example.com" aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "email-error" : undefined} className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:bg-white focus:ring-3 ${emailError ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : "border-slate-200 focus:border-teal-600 focus:ring-teal-100"}`} />{emailError && <p id="email-error" role="alert" className="mt-2 text-sm text-rose-700">{emailError}</p>}</div>
        {mutation.isError && <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{mutation.error instanceof Error ? mutation.error.message : "Không thể tạo lượt kiểm chứng. Vui lòng thử lại."}</p>}
        <div className="mt-6 flex justify-end"><Button type="submit" disabled={!claim.trim() || mutation.isPending || sourceUrls.length > maxSourceUrls} className="w-full sm:w-auto">{mutation.isPending ? "Đang gửi nhận định..." : "Bắt đầu kiểm chứng"}{!mutation.isPending && <ArrowRight size={17} aria-hidden="true" />}</Button></div>
      </form>
      <div className="mt-8 border-t border-slate-200 pt-6"><p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800"><Sparkles size={16} aria-hidden="true" /> Thử với một ví dụ</p><div className="flex flex-wrap gap-2">{examples.map((example) => <button type="button" key={example} onClick={() => { updateClaim(example); mutation.reset(); }} className="max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs leading-5 text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900">{example}</button>)}</div></div>
    </Card>
  );
}
