import { IconDangXuat, IconTab, LogoFinly } from "./BieuTuong";

const CAC_TAB = [
  { ma: "tong_quan", nhan: "Tổng quan" },
  { ma: "thu_chi", nhan: "Thu chi" },
  { ma: "tiet_kiem", nhan: "Tiết kiệm" },
];

export default function ThanhDieuHuong({
  nguoiDung,
  tabDangChon,
  onChonTab,
  onDangXuat,
}) {
  const chuCaiDau = (nguoiDung?.ho_va_ten || "F").trim().charAt(0).toUpperCase();

  return (
    <>
      {/* Sidebar trai cho Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-[#11141A] border-r border-[#262B36] z-20">
        <div className="px-5 py-6 flex items-center gap-3 border-b border-[#262B36]/80">
          <LogoFinly />
          <div>
            <span className="text-lg font-bold tracking-tight text-white block leading-none">
              Finly
            </span>
            <span className="text-xs text-slate-400">Personal Finance</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5">
          {CAC_TAB.map((tab) => {
            const dangChon = tabDangChon === tab.ma;
            return (
              <button
                key={tab.ma}
                type="button"
                aria-current={dangChon ? "page" : undefined}
                onClick={() => onChonTab(tab.ma)}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#11141A] ${
                  dangChon
                    ? "bg-orange-500/12 text-orange-400 border border-orange-500/25"
                    : "text-slate-400 hover:text-slate-100 hover:bg-[#1A1E26] border border-transparent"
                }`}
              >
                {dangChon && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-orange-500" />
                )}
                <IconTab ma={tab.ma} className="w-5 h-5 shrink-0" />
                <span>{tab.nhan}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#262B36]/80 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-[#1A1E26] border border-[#262B36] text-orange-400 font-semibold text-sm flex items-center justify-center shrink-0">
              {chuCaiDau}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Xin chào,</p>
              <p className="text-sm font-medium text-slate-100 truncate">
                {nguoiDung.ho_va_ten}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDangXuat}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#11141A]"
          >
            <IconDangXuat className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Topbar toi gian cho Mobile */}
      <header className="md:hidden sticky top-0 z-20 bg-[#11141A]/95 backdrop-blur border-b border-[#262B36] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LogoFinly kichThuoc="w-8 h-8" />
          <div>
            <span className="text-base font-bold text-white leading-none block">
              Finly
            </span>
            <span className="text-[11px] text-slate-400">
              {nguoiDung.ho_va_ten}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDangXuat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 cursor-pointer"
        >
          <IconDangXuat className="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </button>
      </header>

      {/* Bottom Navigation Bar cho Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#11141A]/95 backdrop-blur border-t border-[#262B36] px-2 py-1.5 grid grid-cols-3 gap-1">
        {CAC_TAB.map((tab) => {
          const dangChon = tabDangChon === tab.ma;
          return (
            <button
              key={tab.ma}
              type="button"
              aria-current={dangChon ? "page" : undefined}
              onClick={() => onChonTab(tab.ma)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                dangChon ? "text-orange-400 bg-orange-500/10" : "text-slate-400"
              }`}
            >
              <IconTab ma={tab.ma} className="w-5 h-5" />
              <span>{tab.nhan}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
