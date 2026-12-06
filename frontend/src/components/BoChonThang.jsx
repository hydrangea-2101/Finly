import { useEffect, useRef, useState } from "react";

const CAC_THANG = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
];

function tachThangNam(chuoi) {
  const [namStr, thangStr] = (chuoi || "").split("-");
  const nam = Number(namStr) || new Date().getFullYear();
  const thang = Number(thangStr) || new Date().getMonth() + 1;
  return { nam, thang };
}

function ghepThangNam(nam, thang) {
  return `${nam}-${String(thang).padStart(2, "0")}`;
}

export default function BoChonThang({
  value,
  onChange,
  canLe = "phai",
  gon = false,
}) {
  const { nam, thang } = tachThangNam(value);
  const [dangMo, setDangMo] = useState(false);
  const [namDangXem, setNamDangXem] = useState(nam);
  const khungRef = useRef(null);

  useEffect(() => {
    setNamDangXem(nam);
  }, [nam]);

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

  function doiThang(buoc) {
    let thangMoi = thang + buoc;
    let namMoi = nam;
    if (thangMoi < 1) {
      thangMoi = 12;
      namMoi -= 1;
    } else if (thangMoi > 12) {
      thangMoi = 1;
      namMoi += 1;
    }
    onChange(ghepThangNam(namMoi, thangMoi));
  }

  function chonThang(thangSo) {
    onChange(ghepThangNam(namDangXem, thangSo));
    setDangMo(false);
  }

  const nhanHienThi = `${String(thang).padStart(2, "0")}/${nam}`;

  return (
    <div ref={khungRef} className={`relative ${gon ? "flex-1 min-w-0" : "inline-block"}`}>
      <div
        className={`items-center bg-white border border-[#EAECEF] rounded-xl p-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${
          gon ? "flex w-full justify-between" : "inline-flex"
        }`}
      >
        <button
          type="button"
          aria-label="Tháng trước"
          onClick={() => doiThang(-1)}
          className={`${
            gon ? "w-7 h-8" : "w-8 h-8"
          } rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-[#F1F3F6] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900`}
        >
          <svg
            aria-hidden="true"
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="Chọn tháng và năm"
          aria-expanded={dangMo}
          onClick={() => setDangMo((mo) => !mo)}
          className={`${
            gon ? "px-1.5 text-xs sm:text-sm gap-1.5" : "px-3 text-sm gap-2"
          } h-8 rounded-lg inline-flex items-center justify-center font-medium text-[#111827] hover:bg-[#F1F3F6] tabular-nums transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900`}
        >
          <svg
            aria-hidden="true"
            className="w-3.5 h-3.5 text-slate-400 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{nhanHienThi}</span>
        </button>

        <button
          type="button"
          aria-label="Tháng sau"
          onClick={() => doiThang(1)}
          className={`${
            gon ? "w-7 h-8" : "w-8 h-8"
          } rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-[#F1F3F6] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900`}
        >
          <svg
            aria-hidden="true"
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {dangMo && (
        <div
          className={`absolute ${
            canLe === "trai" ? "left-0" : "right-0"
          } mt-2 w-64 bg-white border border-[#EAECEF] rounded-2xl shadow-xl shadow-slate-900/10 p-3 z-30`}
        >
          <div className="flex items-center justify-between mb-3 px-1">
            <button
              type="button"
              aria-label="Năm trước"
              onClick={() => setNamDangXem((n) => n - 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-[#F1F3F6] transition cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="text-sm font-semibold text-[#111827] tabular-nums">
              {namDangXem}
            </span>
            <button
              type="button"
              aria-label="Năm sau"
              onClick={() => setNamDangXem((n) => n + 1)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-[#F1F3F6] transition cursor-pointer"
            >
              <svg
                aria-hidden="true"
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {CAC_THANG.map((thangStr, idx) => {
              const thangSo = idx + 1;
              const dangChon = namDangXem === nam && thangSo === thang;
              return (
                <button
                  key={thangStr}
                  type="button"
                  onClick={() => chonThang(thangSo)}
                  className={`py-2 rounded-lg text-xs font-medium tabular-nums transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    dangChon
                      ? "bg-[#111827] text-white"
                      : "text-slate-600 bg-[#F7F8FA] hover:bg-[#EAECEF] hover:text-[#111827]"
                  }`}
                >
                  {thangStr}/{namDangXem}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
