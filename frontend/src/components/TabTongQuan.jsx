import { useEffect, useState } from "react";
import {
  datHanMuc,
  dinhDangTien,
  layTongQuanThang,
  tenDanhMucHienThi,
  xoaHanMuc,
} from "../api/finlyApi";
import { IconDanhMuc, layMauDanhMuc } from "./BieuTuong";

function layThangHienTai() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  return `${nam}-${thang}`;
}

function BieuDoDonutChiTieu({ danhSachChi, tongChi }) {
  const [danhMucNoiBat, setDanhMucNoiBat] = useState(null);
  const banKinh = 68;
  const chuVi = 2 * Math.PI * banKinh;

  if (danhSachChi.length === 0 || tongChi <= 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <svg aria-hidden="true" viewBox="0 0 180 180" className="w-40 h-40">
          <circle
            cx="90"
            cy="90"
            r={banKinh}
            fill="none"
            stroke="#262B36"
            strokeWidth="18"
          />
          <text
            x="90"
            y="86"
            textAnchor="middle"
            className="fill-slate-400 text-[11px]"
          >
            Tổng chi
          </text>
          <text
            x="90"
            y="105"
            textAnchor="middle"
            className="fill-slate-100 text-[15px] font-bold"
          >
            0 đ
          </text>
        </svg>
        <p className="text-sm text-slate-400 mt-2">
          Chưa có khoản chi nào trong tháng này.
        </p>
      </div>
    );
  }

  let doDichTichLuy = 0;
  const cacCung = danhSachChi.map((dm) => {
    const tyLe = dm.tong_tien / tongChi;
    const chieuDai = tyLe * chuVi;
    const cung = {
      ...dm,
      tyLe,
      phanTram: Math.round(tyLe * 100),
      mau: layMauDanhMuc(dm.danh_muc),
      chieuDai,
      doDich: doDichTichLuy,
    };
    doDichTichLuy += chieuDai;
    return cung;
  });

  const cungDangXem = cacCung.find((c) => c.danh_muc === danhMucNoiBat) || null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0">
        <svg
          role="img"
          aria-label={`Biểu đồ phân bổ chi tiêu, tổng chi ${dinhDangTien(tongChi)}`}
          viewBox="0 0 180 180"
          className="w-44 h-44 -rotate-90"
        >
          <circle
            cx="90"
            cy="90"
            r={banKinh}
            fill="none"
            stroke="#1A1E26"
            strokeWidth="20"
          />
          {cacCung.map((cung) => {
            const dangChon = danhMucNoiBat === cung.danh_muc;
            const biLamMo = danhMucNoiBat !== null && !dangChon;
            return (
              <circle
                key={cung.danh_muc}
                cx="90"
                cy="90"
                r={banKinh}
                fill="none"
                stroke={cung.mau.hex}
                strokeWidth={dangChon ? "24" : "20"}
                strokeDasharray={`${Math.max(cung.chieuDai - 2, 1)} ${chuVi}`}
                strokeDashoffset={-cung.doDich}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                style={{ opacity: biLamMo ? 0.3 : 1 }}
                onMouseEnter={() => setDanhMucNoiBat(cung.danh_muc)}
                onMouseLeave={() => setDanhMucNoiBat(null)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5">
          <span className="text-[11px] uppercase tracking-wider text-slate-400 truncate max-w-full">
            {cungDangXem ? tenDanhMucHienThi(cungDangXem.danh_muc) : "Tổng chi"}
          </span>
          <span className="text-sm font-bold text-white tabular-nums mt-0.5">
            {dinhDangTien(cungDangXem ? cungDangXem.tong_tien : tongChi)}
          </span>
          {cungDangXem && (
            <span className="text-[11px] font-semibold text-orange-400 tabular-nums mt-0.5">
              {cungDangXem.phanTram}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 w-full space-y-1.5">
        {cacCung.map((cung) => {
          const dangChon = danhMucNoiBat === cung.danh_muc;
          return (
            <button
              key={cung.danh_muc}
              type="button"
              onMouseEnter={() => setDanhMucNoiBat(cung.danh_muc)}
              onMouseLeave={() => setDanhMucNoiBat(null)}
              onFocus={() => setDanhMucNoiBat(cung.danh_muc)}
              onBlur={() => setDanhMucNoiBat(null)}
              className={`w-full flex items-center justify-between gap-3 text-sm px-2.5 py-1.5 rounded-xl transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${
                dangChon ? "bg-[#1A1E26]" : "hover:bg-[#1A1E26]/60"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cung.mau.hex }}
                />
                <span className="text-slate-200 truncate">
                  {tenDanhMucHienThi(cung.danh_muc)}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">
                  {cung.phanTram}%
                </span>
              </div>
              <span className="font-semibold text-rose-400 tabular-nums shrink-0">
                {dinhDangTien(cung.tong_tien)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TabTongQuan({ token, onHetPhien }) {
  const [thang, setThang] = useState(() => layThangHienTai());
  const [tongQuan, setTongQuan] = useState(null);
  const [nhapHanMuc, setNhapHanMuc] = useState("");
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");

  async function taiDuLieu(thangCanTai) {
    setDangTai(true);
    setLoi("");
    try {
      const duLieu = await layTongQuanThang(token, thangCanTai);
      setTongQuan(duLieu);
      setNhapHanMuc(duLieu.han_muc !== null ? String(duLieu.han_muc) : "");
    } catch (err) {
      if (err.status === 401) {
        onHetPhien();
        return;
      }
      setLoi(err.message);
    } finally {
      setDangTai(false);
    }
  }

  useEffect(() => {
    taiDuLieu(thang);
  }, [thang]);

  async function xuLyLuuHanMuc(e) {
    e.preventDefault();
    setLoi("");
    setThongBao("");
    const soTien = Number(nhapHanMuc);
    if (!Number.isInteger(soTien) || soTien <= 0) {
      setLoi("Số tiền hạn mức phải là số nguyên lớn hơn 0.");
      return;
    }
    try {
      await datHanMuc(token, thang, soTien);
      setThongBao(`Đã lưu hạn mức tháng ${thang}.`);
      await taiDuLieu(thang);
    } catch (err) {
      if (err.status === 401) {
        onHetPhien();
        return;
      }
      setLoi(err.message);
    }
  }

  async function xuLyXoaHanMuc() {
    setLoi("");
    setThongBao("");
    try {
      await xoaHanMuc(token, thang);
      setThongBao(`Đã xóa hạn mức tháng ${thang}.`);
      await taiDuLieu(thang);
    } catch (err) {
      if (err.status === 401) {
        onHetPhien();
        return;
      }
      setLoi(err.message);
    }
  }

  const phanTramThuc =
    tongQuan && tongQuan.han_muc
      ? Math.round((tongQuan.tong_chi / tongQuan.han_muc) * 100)
      : 0;
  const phanTramThanh = Math.min(100, phanTramThuc);

  const trangThaiHanMuc =
    tongQuan && tongQuan.vuot_han_muc
      ? {
          nhan: "Vượt hạn mức",
          thanh: "bg-rose-500",
          badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
          chu: "text-rose-400",
        }
      : phanTramThuc >= 75
        ? {
            nhan: "Sắp chạm ngưỡng",
            thanh: "bg-orange-500",
            badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
            chu: "text-orange-400",
          }
        : {
            nhan: "An toàn",
            thanh: "bg-emerald-500",
            badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
            chu: "text-emerald-400",
          };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Tổng quan theo tháng
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Theo dõi dòng tiền, hạn mức chi tiêu và phân bổ theo danh mục
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="chon-thang-tong-quan"
            className="text-sm font-medium text-slate-300"
          >
            Tháng:
          </label>
          <input
            id="chon-thang-tong-quan"
            type="month"
            value={thang}
            onChange={(e) => {
              setThongBao("");
              setThang(e.target.value);
            }}
            className="px-3.5 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>
      </div>

      {loi && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          {loi}
        </div>
      )}
      {thongBao && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
          {thongBao}
        </div>
      )}

      {dangTai || !tongQuan ? (
        <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-8 text-slate-400 text-sm">
          Đang tải số liệu tháng {thang}...
        </div>
      ) : (
        <>
          {/* 4 the KPI dong deu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Tổng thu
                </p>
                <p className="text-2xl font-bold text-emerald-400 tabular-nums mt-2">
                  {dinhDangTien(tongQuan.tong_thu)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Tổng chi
                </p>
                <p className="text-2xl font-bold text-rose-400 tabular-nums mt-2">
                  {dinhDangTien(tongQuan.tong_chi)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/25 text-rose-400 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M19 12l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Chênh lệch tháng
                </p>
                <p
                  className={`text-2xl font-bold tabular-nums mt-2 ${
                    tongQuan.chenh_lech >= 0 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {dinhDangTien(tongQuan.chenh_lech)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/25 text-blue-400 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 17l6-6 4 4 6-8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Hạn mức tháng
                </p>
                <p className="text-2xl font-bold text-white tabular-nums mt-2">
                  {dinhDangTien(tongQuan.han_muc)}
                </p>
                {tongQuan.han_muc !== null && (
                  <p
                    className={`text-xs font-medium mt-1.5 tabular-nums ${
                      tongQuan.vuot_han_muc ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {tongQuan.vuot_han_muc
                      ? `Vượt ${dinhDangTien(Math.abs(tongQuan.con_lai_trong_han_muc))}`
                      : `Còn lại ${dinhDangTien(tongQuan.con_lai_trong_han_muc)}`}
                  </p>
                )}
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/25 text-orange-400 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Khoi Thiet lap & Thanh tien do han muc */}
          <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-white">
                  Thiết lập hạn mức tháng {thang}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Đặt giới hạn chi tiêu để theo dõi mức độ an toàn trong tháng
                </p>
              </div>
              <form
                onSubmit={xuLyLuuHanMuc}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  id="nhap-han-muc"
                  type="number"
                  min={1}
                  step={1}
                  value={nhapHanMuc}
                  onChange={(e) => setNhapHanMuc(e.target.value)}
                  placeholder="Ví dụ: 5000000"
                  className="px-3.5 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 placeholder-slate-500 w-44 tabular-nums focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-xl shadow-sm shadow-orange-500/20 transition cursor-pointer"
                >
                  Lưu hạn mức
                </button>
                {tongQuan.han_muc !== null && (
                  <button
                    type="button"
                    onClick={xuLyXoaHanMuc}
                    className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 text-sm font-medium rounded-xl transition cursor-pointer"
                  >
                    Xóa hạn mức
                  </button>
                )}
              </form>
            </div>

            {tongQuan.han_muc !== null && (
              <div className="pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2 tabular-nums">
                  <div className="flex items-center gap-2">
                    <span>
                      Đã chi{" "}
                      <strong className="text-slate-200">
                        {dinhDangTien(tongQuan.tong_chi)}
                      </strong>{" "}
                      / {dinhDangTien(tongQuan.han_muc)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[11px] font-medium ${trangThaiHanMuc.badge}`}
                    >
                      {trangThaiHanMuc.nhan}
                    </span>
                  </div>
                  <span className={`font-semibold ${trangThaiHanMuc.chu}`}>
                    {phanTramThuc}%
                  </span>
                </div>
                <div className="w-full h-3 bg-[#1A1E26] border border-[#262B36] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${trangThaiHanMuc.thanh}`}
                    style={{ width: `${phanTramThanh}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2 cot: Donut Chi tieu + Chi tiet Thu theo danh muc */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5">
              <h3 className="font-semibold text-white mb-4">
                Phân bổ chi tiêu theo danh mục
              </h3>
              <BieuDoDonutChiTieu
                danhSachChi={tongQuan.chi_theo_danh_muc}
                tongChi={tongQuan.tong_chi}
              />
            </div>

            <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5 flex flex-col gap-5">
              <div>
                <h3 className="font-semibold text-white mb-3">
                  Thu theo danh mục
                </h3>
                {tongQuan.thu_theo_danh_muc.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Chưa có khoản thu nào trong tháng này.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tongQuan.thu_theo_danh_muc.map((dm) => {
                      const mau = layMauDanhMuc(dm.danh_muc);
                      const tyLe =
                        tongQuan.tong_thu > 0
                          ? Math.round((dm.tong_tien / tongQuan.tong_thu) * 100)
                          : 0;
                      return (
                        <div key={dm.danh_muc} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${mau.nen}`}
                              >
                                <IconDanhMuc maDanhMuc={dm.danh_muc} />
                              </span>
                              <span className="text-slate-200 truncate">
                                {tenDanhMucHienThi(dm.danh_muc)}
                              </span>
                            </div>
                            <span className="font-semibold text-emerald-400 tabular-nums shrink-0">
                              +{dinhDangTien(dm.tong_tien)}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1A1E26] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${tyLe}%`,
                                backgroundColor: mau.hex,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
