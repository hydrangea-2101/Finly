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
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <span className="text-xl font-bold text-emerald-700">Finly</span>
          <nav className="flex items-center gap-1">
            {CAC_TAB.map((tab) => (
              <button
                key={tab.ma}
                type="button"
                onClick={() => onChonTab(tab.ma)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  tabDangChon === tab.ma
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.nhan}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">
            Xin chào,{" "}
            <strong className="text-slate-900">{nguoiDung.ho_va_ten}</strong>
          </span>
          <button
            type="button"
            onClick={onDangXuat}
            className="px-3 py-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </header>
  );
}
