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
      {/* Sidebar trai cho Desktop — Editorial White */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:fixed md:inset-y-0 bg-white border-r border-[#EAECEF] z-20">
        <div className="px-5 py-6 flex items-center gap-3">
          <LogoFinly />
          <div>
            <span className="text-base font-bold tracking-tight text-[#111827] block leading-none">
              Finly
            </span>
            <span className="text-xs text-[#6B7280] mt-0.5 block">
              Tài chính cá nhân
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {CAC_TAB.map((tab) => {
            const dangChon = tabDangChon === tab.ma;
            return (
              <button
                key={tab.ma}
                type="button"
                aria-current={dangChon ? "page" : undefined}
                onClick={() => onChonTab(tab.ma)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  dangChon
                    ? "bg-[#F1F3F6] text-[#111827]"
                    : "text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F8FA]"
                }`}
              >
                <IconTab
                  ma={tab.ma}
                  className={`w-[18px] h-[18px] shrink-0 ${
                    dangChon ? "text-[#111827]" : "text-slate-400"
                  }`}
                />
                <span>{tab.nhan}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EAECEF] space-y-3">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-[#F1F3F6] border border-[#EAECEF] text-[#111827] font-semibold text-xs flex items-center justify-center shrink-0">
              {chuCaiDau}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#111827] truncate">
                {nguoiDung.ho_va_ten}
              </p>
              <p className="text-[11px] text-[#6B7280] truncate">
                {nguoiDung.email || "Tài khoản cá nhân"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onDangXuat}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#6B7280] hover:text-rose-600 hover:bg-rose-50 border border-[#EAECEF] hover:border-rose-200 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <IconDangXuat className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Topbar toi gian cho Mobile */}
      <header className="md:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#EAECEF] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <LogoFinly kichThuoc="w-8 h-8" />
          <div>
            <span className="text-base font-bold text-[#111827] leading-none block">
              Finly
            </span>
            <span className="text-[11px] text-[#6B7280]">
              {nguoiDung.ho_va_ten}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onDangXuat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#6B7280] hover:text-rose-600 bg-[#F7F8FA] border border-[#EAECEF] cursor-pointer"
        >
          <IconDangXuat className="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </button>
      </header>

      {/* Bottom Navigation Bar cho Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur border-t border-[#EAECEF] px-2 py-1.5 grid grid-cols-3 gap-1">
        {CAC_TAB.map((tab) => {
          const dangChon = tabDangChon === tab.ma;
          return (
            <button
              key={tab.ma}
              type="button"
              aria-current={dangChon ? "page" : undefined}
              onClick={() => onChonTab(tab.ma)}
              className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                dangChon ? "text-[#111827] bg-[#F1F3F6]" : "text-[#6B7280]"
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
