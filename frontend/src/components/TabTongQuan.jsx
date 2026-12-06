import { useEffect, useState } from "react";
import {
  datHanMuc,
  dinhDangTien,
  layTongQuanThang,
  tenDanhMucHienThi,
  xoaHanMuc,
} from "../api/finlyApi";
import { IconDanhMuc, layMauDanhMuc } from "./BieuTuong";
import BoChonThang from "./BoChonThang";

function layThangHienTai() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  return `${nam}-${thang}`;
}

function dinhDangThangNam(thang) {
  const [namStr, thangStr] = (thang || "").split("-");
  if (!namStr || !thangStr) {
    return thang;
  }
  return `${thangStr}/${namStr}`;
}

function BieuDoDonutChiTieu({ danhSachChi, tongChi }) {
  const [danhMucNoiBat, setDanhMucNoiBat] = useState(null);
  const banKinh = 70;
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
            stroke="#F1F3F6"
            strokeWidth="15"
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
            className="fill-slate-900 text-[15px] font-semibold"
          >
            0 đ
          </text>
        </svg>
        <p className="text-sm text-[#6B7280] mt-2">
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

  const cungDangXem =
    cacCung.find((c) => c.danh_muc === danhMucNoiBat) || null;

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
            stroke="#F1F3F6"
            strokeWidth="16"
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
                strokeWidth={dangChon ? "20" : "16"}
                strokeDasharray={`${Math.max(cung.chieuDai - 2, 1)} ${chuVi}`}
                strokeDashoffset={-cung.doDich}
                strokeLinecap="butt"
                className="transition-all duration-200 cursor-pointer"
                style={{ opacity: biLamMo ? 0.25 : 1 }}
                onMouseEnter={() => setDanhMucNoiBat(cung.danh_muc)}
                onMouseLeave={() => setDanhMucNoiBat(null)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5">
          <span className="text-[11px] uppercase tracking-wider text-[#6B7280] truncate max-w-full">
            {cungDangXem ? tenDanhMucHienThi(cungDangXem.danh_muc) : "Tổng chi"}
          </span>
          <span className="text-sm font-bold text-[#111827] tabular-nums mt-0.5">
            {dinhDangTien(cungDangXem ? cungDangXem.tong_tien : tongChi)}
          </span>
          {cungDangXem && (
            <span className="text-[11px] font-semibold text-slate-600 tabular-nums mt-0.5">
              {cungDangXem.phanTram}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 w-full space-y-1">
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
              className={`w-full flex items-center justify-between gap-3 text-sm px-2.5 py-2 rounded-xl transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                dangChon ? "bg-[#F1F3F6]" : "hover:bg-[#F7F8FA]"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cung.mau.hex }}
                />
                <span className="text-[#111827] font-medium truncate">
                  {tenDanhMucHienThi(cung.danh_muc)}
                </span>
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {cung.phanTram}%
                </span>
              </div>
              <span className="font-semibold text-[#111827] tabular-nums shrink-0">
                {dinhDangTien(cung.tong_tien)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TabTongQuan({ token, onHetPhien, onMoThemGiaoDich }) {
  const [thang, setThang] = useState(() => layThangHienTai());
  const [tongQuan, setTongQuan] = useState(null);
  const [nhapHanMuc, setNhapHanMuc] = useState("");
  const [dangSuaHanMuc, setDangSuaHanMuc] = useState(false);
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState("");

  const nhanThang = dinhDangThangNam(thang);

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
    setDangSuaHanMuc(false);
    taiDuLieu(thang);
  }, [thang]);

  async function xuLyLuuHanMuc(e) {
    e.preventDefault();
    setLoi("");
    const soTien = Number(nhapHanMuc);
    if (!Number.isInteger(soTien) || soTien <= 0) {
      setLoi("Số tiền hạn mức phải là số nguyên lớn hơn 0.");
      return;
    }
    try {
      await datHanMuc(token, thang, soTien);
      setDangSuaHanMuc(false);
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
    try {
      await xoaHanMuc(token, thang);
      setDangSuaHanMuc(false);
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
          thanh: "bg-rose-600",
          badge: "bg-rose-50 text-rose-700 border-rose-200",
          chu: "text-rose-600",
        }
      : phanTramThuc >= 75
        ? {
            nhan: "Sắp chạm ngưỡng",
            thanh: "bg-amber-500",
            badge: "bg-amber-50 text-amber-700 border-amber-200",
            chu: "text-amber-600",
          }
        : {
            nhan: "An toàn",
            thanh: "bg-emerald-600",
            badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
            chu: "text-emerald-600",
          };

  return (
    <div className="flex flex-col gap-5">
      {loi && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {loi}
        </div>
      )}

      {dangTai || !tongQuan ? (
        <div className="finly-card rounded-2xl p-8 text-[#6B7280] text-sm">
          Đang tải số liệu tháng {nhanThang}...
        </div>
      ) : (
        <>
          {/* Khoi Hero Bento vuong van: Trai (2/3) cao day bang Phai (1/3: Thanh chon thang + The han muc) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            <div className="lg:col-span-2 finly-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
                  Chênh lệch dòng tiền · {nhanThang}
                </p>
                <p
                  className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums mt-2.5 ${
                    tongQuan.chenh_lech >= 0 ? "text-[#111827]" : "text-rose-600"
                  }`}
                >
                  {tongQuan.chenh_lech > 0 ? "+" : ""}
                  {dinhDangTien(tongQuan.chenh_lech)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-5 border-t border-[#EAECEF]">
                <div>
                  <p className="text-xs font-medium text-[#6B7280] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Tổng thu
                  </p>
                  <p className="text-xl sm:text-2xl font-semibold text-emerald-600 tabular-nums mt-1">
                    +{dinhDangTien(tongQuan.tong_thu)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#6B7280] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Tổng chi
                  </p>
                  <p className="text-xl sm:text-2xl font-semibold text-rose-600 tabular-nums mt-1">
                    -{dinhDangTien(tongQuan.tong_chi)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <BoChonThang
                  value={thang}
                  onChange={(thangMoi) => setThang(thangMoi)}
                  gon
                />
                {onMoThemGiaoDich && (
                  <button
                    type="button"
                    onClick={onMoThemGiaoDich}
                    className="h-10 px-3.5 shrink-0 inline-flex items-center gap-1.5 bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-sm font-medium rounded-xl shadow-sm transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FA]"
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
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>Thêm</span>
                  </button>
                )}
              </div>

              {/* The Han muc thang khit day voi ben trai */}
              <div className="flex-1 finly-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#6B7280]">
                    Hạn mức tháng
                  </p>
                  <p className="text-2xl font-bold text-[#111827] tabular-nums mt-1.5">
                    {dinhDangTien(tongQuan.han_muc)}
                  </p>
                </div>
                {!dangSuaHanMuc && (
                  <button
                    type="button"
                    onClick={() => setDangSuaHanMuc(true)}
                    className="px-2.5 py-1 text-xs font-medium text-[#374151] bg-[#F7F8FA] hover:bg-[#EAECEF] border border-[#EAECEF] rounded-lg transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                  >
                    {tongQuan.han_muc !== null ? "Sửa" : "Đặt hạn mức"}
                  </button>
                )}
              </div>

              {dangSuaHanMuc ? (
                <form
                  onSubmit={xuLyLuuHanMuc}
                  className="flex flex-col gap-2.5 pt-2 border-t border-[#EAECEF]"
                >
                  <input
                    id="nhap-han-muc"
                    aria-label="Số tiền hạn mức tháng"
                    type="number"
                    min={1}
                    step={1}
                    value={nhapHanMuc}
                    onChange={(e) => setNhapHanMuc(e.target.value)}
                    placeholder="Ví dụ: 5000000"
                    className="w-full px-3 py-2 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 tabular-nums focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium rounded-lg transition cursor-pointer"
                    >
                      Lưu
                    </button>
                    {tongQuan.han_muc !== null && (
                      <button
                        type="button"
                        onClick={xuLyXoaHanMuc}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-medium rounded-lg transition cursor-pointer"
                      >
                        Xóa
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDangSuaHanMuc(false);
                        setNhapHanMuc(
                          tongQuan.han_muc !== null
                            ? String(tongQuan.han_muc)
                            : "",
                        );
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] rounded-lg cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : tongQuan.han_muc !== null ? (
                <div className="space-y-2.5 pt-2 border-t border-[#EAECEF]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full border font-medium ${trangThaiHanMuc.badge}`}
                    >
                      {trangThaiHanMuc.nhan}
                    </span>
                    <span
                      className={`font-semibold tabular-nums ${trangThaiHanMuc.chu}`}
                    >
                      {phanTramThuc}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#F1F3F6] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${trangThaiHanMuc.thanh}`}
                      style={{ width: `${phanTramThanh}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#6B7280] tabular-nums">
                    {tongQuan.vuot_han_muc
                      ? `Vượt ${dinhDangTien(Math.abs(tongQuan.con_lai_trong_han_muc))}`
                      : `Còn lại ${dinhDangTien(tongQuan.con_lai_trong_han_muc)}`}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#6B7280] pt-2 border-t border-[#EAECEF]">
                  Đặt giới hạn chi tiêu để theo dõi mức độ an toàn trong tháng.
                </p>
              )}
              </div>
            </div>
          </div>

          {/* 2 cot: Donut Chi tieu + Thu theo danh muc */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="finly-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-[#111827] mb-5">
                Phân bổ chi tiêu
              </h3>
              <BieuDoDonutChiTieu
                danhSachChi={tongQuan.chi_theo_danh_muc}
                tongChi={tongQuan.tong_chi}
              />
            </div>

            <div className="finly-card rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-[#111827] mb-5">
                Thu theo danh mục
              </h3>
              {tongQuan.thu_theo_danh_muc.length === 0 ? (
                <p className="text-sm text-[#6B7280]">
                  Chưa có khoản thu nào trong tháng này.
                </p>
              ) : (
                <div className="space-y-4">
                  {tongQuan.thu_theo_danh_muc.map((dm) => {
                    const mau = layMauDanhMuc(dm.danh_muc);
                    const tyLe =
                      tongQuan.tong_thu > 0
                        ? Math.round((dm.tong_tien / tongQuan.tong_thu) * 100)
                        : 0;
                    return (
                      <div key={dm.danh_muc} className="space-y-2">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${mau.nen}`}
                            >
                              <IconDanhMuc maDanhMuc={dm.danh_muc} />
                            </span>
                            <span className="text-[#111827] font-medium truncate">
                              {tenDanhMucHienThi(dm.danh_muc)}
                            </span>
                          </div>
                          <span className="font-semibold text-emerald-600 tabular-nums shrink-0">
                            +{dinhDangTien(dm.tong_tien)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#F1F3F6] rounded-full overflow-hidden">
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
        </>
      )}
    </div>
  );
}
