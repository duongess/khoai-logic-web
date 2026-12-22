import { Lightbulb } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";

export function OverallNote({ note }: { note: string }) {
  if (!note.trim()) return null;
  return <section className="mb-9 rounded-2xl border border-teal-200 bg-teal-50/60 p-5 sm:p-6"><h2 className="mb-3 flex items-center gap-2 text-base font-bold text-teal-950"><Lightbulb size={18} aria-hidden="true" /> Nhận định tổng quan</h2><Markdown>{note}</Markdown></section>;
}
