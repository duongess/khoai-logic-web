import { ClaimForm } from "@/components/home/ClaimForm";
import { RecentJobs } from "@/components/home/RecentJobs";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"><span className="h-1.5 w-1.5 rounded-full bg-teal-600" /> Công cụ kiểm chứng nhận định</div>
        <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">Hiểu rõ một nhận định<br /><span className="text-teal-800">trước khi tin hoặc chia sẻ.</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">Khoai Logic chia nhận định thành các ý nhỏ, xem xét logic hình thức và đối chiếu bằng chứng thực tế trong một báo cáo dễ đọc.</p>
      </div>
      <ClaimForm />
      <RecentJobs />
      <div className="mx-auto mt-10 grid max-w-4xl gap-4 text-sm text-slate-600 sm:grid-cols-3">
        <p className="rounded-xl border border-slate-200 bg-white p-4"><strong className="mb-1 block text-slate-800">01 · Tách ý</strong>Nhìn rõ từng phần của nhận định.</p>
        <p className="rounded-xl border border-slate-200 bg-white p-4"><strong className="mb-1 block text-slate-800">02 · Kiểm tra</strong>Phân biệt suy luận logic và bằng chứng thực tế.</p>
        <p className="rounded-xl border border-slate-200 bg-white p-4"><strong className="mb-1 block text-slate-800">03 · Đọc kết quả</strong>Xem giải thích, nguồn và mã Lean khi cần.</p>
      </div>
    </main>
  );
}
