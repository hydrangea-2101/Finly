export const MAU_DANH_MUC = {
  an_uong: { hex: "#F97316", nen: "bg-orange-500/15 text-orange-400 border-orange-500/25" },
  nha_o: { hex: "#3B82F6", nen: "bg-blue-500/15 text-blue-400 border-blue-500/25" },
  di_chuyen: { hex: "#06B6D4", nen: "bg-cyan-500/15 text-cyan-400 border-cyan-500/25" },
  mua_sam: { hex: "#EC4899", nen: "bg-pink-500/15 text-pink-400 border-pink-500/25" },
  giai_tri: { hex: "#8B5CF6", nen: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
  suc_khoe: { hex: "#F43F5E", nen: "bg-rose-500/15 text-rose-400 border-rose-500/25" },
  hoc_tap: { hex: "#EAB308", nen: "bg-yellow-500/15 text-yellow-400 border-yellow-500/25" },
  chi_khac: { hex: "#64748B", nen: "bg-slate-500/15 text-slate-300 border-slate-500/25" },
  luong: { hex: "#10B981", nen: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  thuong: { hex: "#22C55E", nen: "bg-green-500/15 text-green-400 border-green-500/25" },
  dau_tu: { hex: "#14B8A6", nen: "bg-teal-500/15 text-teal-400 border-teal-500/25" },
  thu_nhap_khac: { hex: "#84CC16", nen: "bg-lime-500/15 text-lime-400 border-lime-500/25" },
};

export function layMauDanhMuc(maDanhMuc) {
  return (
    MAU_DANH_MUC[maDanhMuc] || {
      hex: "#64748B",
      nen: "bg-slate-500/15 text-slate-300 border-slate-500/25",
    }
  );
}

export function LogoFinly({ kichThuoc = "w-9 h-9" }) {
  return (
    <div
      className={`${kichThuoc} rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/20 shrink-0`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
        <path
          d="M6 5h12v3.5H10v3.5h6.5v3.5H10V20H6V5z"
          fill="currentColor"
        />
        <circle cx="17.5" cy="17.5" r="2.2" fill="#A7F3D0" />
      </svg>
    </div>
  );
}

export function IconTab({ ma, className = "w-5 h-5" }) {
  if (ma === "tong_quan") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="2" />
        <rect x="14" y="3" width="7" height="5" rx="2" />
        <rect x="14" y="12" width="7" height="9" rx="2" />
        <rect x="3" y="16" width="7" height="5" rx="2" />
      </svg>
    );
  }
  if (ma === "thu_chi") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 10l5-5 5 5" />
        <path d="M12 5v14" />
        <path d="M17 14l-5 5-5-5" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z" />
      <path d="M2 9v1c0 1.1.9 2 2 2h1" />
      <circle cx="16" cy="11" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconDangXuat({ className = "w-4 h-4" }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function IconDanhMuc({ maDanhMuc, className = "w-4 h-4" }) {
  const props = {
    "aria-hidden": "true",
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (maDanhMuc) {
    case "an_uong":
      return (
        <svg {...props}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3v7" />
        </svg>
      );
    case "nha_o":
      return (
        <svg {...props}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9 21v-6h6v6" />
        </svg>
      );
    case "di_chuyen":
      return (
        <svg {...props}>
          <path d="M5 17h14v-5l-2-5H7l-2 5v5z" />
          <circle cx="7.5" cy="17.5" r="1.5" />
          <circle cx="16.5" cy="17.5" r="1.5" />
        </svg>
      );
    case "mua_sam":
      return (
        <svg {...props}>
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "giai_tri":
      return (
        <svg {...props}>
          <rect x="2" y="6" width="20" height="12" rx="3" />
          <path d="M6 12h4" />
          <path d="M8 10v4" />
          <circle cx="15" cy="11" r="1" fill="currentColor" />
          <circle cx="17" cy="13" r="1" fill="currentColor" />
        </svg>
      );
    case "suc_khoe":
      return (
        <svg {...props}>
          <path d="M12 21s-7-4.35-9-8.5C1.5 9.2 3.5 5 7.5 5c2 0 3.5 1.2 4.5 2.6C13 6.2 14.5 5 16.5 5 20.5 5 22.5 9.2 21 12.5 19 16.65 12 21 12 21z" />
        </svg>
      );
    case "hoc_tap":
      return (
        <svg {...props}>
          <path d="M22 10L12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
        </svg>
      );
    case "luong":
      return (
        <svg {...props}>
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      );
    case "thuong":
      return (
        <svg {...props}>
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" rx="1" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      );
    case "dau_tu":
      return (
        <svg {...props}>
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
  }
}
