import { useEffect, useRef, useState } from "react";

export default function BoChonLuaChon({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  canLe = "trai",
  dayChieuRong = false,
  nen = "xam",
}) {
  const [dangMo, setDangMo] = useState(false);
  const khungRef = useRef(null);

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

  const mucDangChon =
    options.find((opt) => opt.value === value) || options[0] || { label: "" };

  const lopNen =
    nen === "trang"
      ? "bg-white border-[#D1D5DB] hover:border-slate-400 py-2.5"
      : "bg-[#F7F8FA] border-[#EAECEF] hover:bg-[#F1F3F6] py-2";

  return (
    <div
      ref={khungRef}
      className={`relative ${dayChieuRong ? "w-full" : "inline-block"}`}
    >
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={dangMo}
        onClick={() => setDangMo((mo) => !mo)}
        className={`${
          dayChieuRong ? "w-full" : "min-w-[124px]"
        } px-3.5 ${lopNen} border rounded-xl text-sm font-medium text-[#111827] flex items-center justify-between gap-2.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900`}
      >
        <span className="truncate">{mucDangChon.label}</span>
        <svg
          aria-hidden="true"
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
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
        <div
          role="listbox"
          className={`absolute ${
            canLe === "phai" ? "right-0" : "left-0"
          } mt-2 ${
            dayChieuRong ? "w-full" : "min-w-[168px]"
          } max-h-64 overflow-y-auto bg-white border border-[#EAECEF] rounded-2xl shadow-xl shadow-slate-900/10 p-1.5 z-30 flex flex-col gap-1`}
        >
          {options.map((opt) => {
            const dangChon = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={dangChon}
                onClick={() => {
                  onChange(opt.value);
                  setDangMo(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium flex items-center justify-between gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  dangChon
                    ? "bg-[#111827] text-white"
                    : "text-[#374151] hover:bg-[#F1F3F6] hover:text-[#111827]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {dangChon && (
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
