import type { Metadata } from "next";
import Link from "next/link";
import { ScanSearch } from "lucide-react";
import { Providers } from "@/lib/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Khoai Logic | Kiểm chứng nhận định",
  description: "Đọc báo cáo kiểm chứng logic và bằng chứng theo từng nhận định.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className="min-h-screen antialiased">
        <Providers>
          <header className="border-b border-slate-200/80 bg-white/90">
            <div className="mx-auto flex max-w-6xl items-center justify-center px-5 py-4 sm:px-8">
              <Link href="/" aria-label="Khoai Logic, về trang chủ" className="inline-flex items-center gap-3.5 text-teal-900 transition-colors hover:text-teal-700">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-800 text-white"><ScanSearch size={26} strokeWidth={2.2} aria-hidden="true" /></span>
                <span className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">Khoai Logic</span>
              </Link>
            </div>
          </header>
          {children}
          <footer className="mx-auto max-w-6xl px-5 py-8 text-center text-xs text-slate-500 sm:px-8">Kết quả là công cụ hỗ trợ đánh giá. Hãy đọc cả lập luận và nguồn tham khảo.</footer>
        </Providers>
      </body>
    </html>
  );
}
