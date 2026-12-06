import { useEffect, useRef, useState } from "react";

function laySoNgayTrongThang(chuoiThang) {
  const [namStr, thangStr] = (chuoiThang || "").split("-");
  const nam = Number(namStr) || new Date().getFullYear();
  const thang = Number(thangStr) || new Date().getMonth() + 1;
  return new Date(nam, thang, 0).getDate();
}

export default function BoChonNgay({ thang, value, onChange }) {
  const [dangMo, setDangMo] = useState(false);
  const khungRef = useRef(null);
  const soNgay = laySoNgayTrongThang(thang);

  useEffect(() => {
    if (!dangMo) {
      return undefined;
    }
    function xuLyClickNgoai(e) {
      if (khungRef.current && !khungRef.current.contains(e.target)) {
        setDangMo(false);
      }
    }
    function xuLyPhim(e) {
      if (e.key === "Escape") {
        setDangMo(false);
      }
    }
    document.addEventListener("mousedown", xuLyClickNgoai);
    document.addEventListener("keydown", xuLyPhim);
    return () => {
      document.removeEventListener("mousedown", xuLyClickNgoai);
      document.removeEventListener("keydown", xuLyPhim);
    };
  }, [dangMo]);

  const danhSachNgay = Array.from({ length: soNgay }, (_, idx) => idx + 1);
  const nhanHienThi =
    value !== null ? `Ngày ${String(value).padStart(2, "0")}` : "Cả tháng";
  const conChoHangCuoi = 7 - (soNgay % 7);

  return (
    <div ref={khungRef} className="relative inline-block">
      <button
        type="button"
        aria-label="Chọn ngày trong tháng"
        aria-expanded={dangMo}
        onClick={() => setDangMo((mo) => !mo)}
        className="h-10 px-3.5 bg-white border border-[#EAECEF] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium text-[#111827] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex items-center gap-2 transition cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
      >
        <span>{nhanHienThi}</span>
        <svg
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            dangMo ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {dangMo && (
        <div className="absolute left-0 mt-2 w-64 bg-white border border-[#EAECEF] rounded-2xl shadow-xl shadow-slate-900/10 p-3 z-30">
          <div className="grid grid-cols-7 gap-1 items-center">
            {danhSachNgay.map((ngaySo) => {
              const dangChon = value === ngaySo;
              return (
                <button
                  key={ngaySo}
                  type="button"
                  onClick={() => {
                    onChange(ngaySo);
                    setDangMo(false);
                  }}
                  className={`h-8 rounded-lg text-xs font-medium tabular-nums transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    dangChon
                      ? "bg-[#111827] text-white"
                      : "text-[#374151] bg-[#F7F8FA] hover:bg-[#EAECEF] hover:text-[#111827]"
                  }`}
                >
                  {String(ngaySo).padStart(2, "0")}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onChange(null);
                setDangMo(false);
              }}
              style={{
                gridColumn:
                  conChoHangCuoi === 7 ? "1 / -1" : `span ${conChoHangCuoi}`,
              }}
              className="h-8 px-2 justify-self-end text-xs font-medium text-[#6B7280] hover:text-[#111827] rounded-lg hover:bg-[#F7F8FA] transition cursor-pointer"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
