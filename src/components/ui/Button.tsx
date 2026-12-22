import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };

export function Button({ variant = "primary", className = "", ...props }: Props) {
  const base = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60";
  const style = variant === "primary"
    ? "bg-teal-800 text-white hover:bg-teal-900"
    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
  return <button className={`${base} ${style} ${className}`} {...props} />;
}
