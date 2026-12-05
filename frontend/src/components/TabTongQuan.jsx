import { useEffect, useState } from "react";
import {
  datHanMuc,
  dinhDangTien,
  layTongQuanThang,
  tenDanhMucHienThi,
  xoaHanMuc,
} from "../api/finlyApi";

function layThangHienTai() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  return `${nam}-${thang}`;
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

  const phanTramChi =
    tongQuan && tongQuan.han_muc
      ? Math.min(100, Math.round((tongQuan.tong_chi / tongQuan.han_muc) * 100))
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Tổng quan theo tháng
          </h2>
          <p className="text-sm text-slate-500">
            Theo dõi thu chi, hạn mức và cơ cấu chi tiêu theo danh mục
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700">Tháng:</label>
          <input
            type="month"
            value={thang}
            onChange={(e) => {
              setThongBao("");
              setThang(e.target.value);
            }}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
          />
        </div>
      </div>

      {loi && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {loi}
        </div>
      )}
      {thongBao && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {thongBao}
        </div>
      )}

      {dangTai || !tongQuan ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-500 text-sm">
          Đang tải số liệu tháng {thang}...
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-sm text-slate-500">Tổng thu</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                {dinhDangTien(tongQuan.tong_thu)}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-sm text-slate-500">Tổng chi</p>
              <p className="text-2xl font-bold text-rose-600 mt-1">
                {dinhDangTien(tongQuan.tong_chi)}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-sm text-slate-500">Chênh lệch tháng</p>
              <p
                className={`text-2xl font-bold mt-1 ${
                  tongQuan.chenh_lech >= 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {dinhDangTien(tongQuan.chenh_lech)}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-sm text-slate-500">Hạn mức tháng</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {dinhDangTien(tongQuan.han_muc)}
              </p>
              {tongQuan.han_muc !== null && (
                <p
                  className={`text-xs font-medium mt-1 ${
                    tongQuan.vuot_han_muc ? "text-rose-600" : "text-emerald-700"
                  }`}
                >
                  {tongQuan.vuot_han_muc
                    ? `Vượt hạn mức ${dinhDangTien(Math.abs(tongQuan.con_lai_trong_han_muc))}`
                    : `Còn lại ${dinhDangTien(tongQuan.con_lai_trong_han_muc)}`}
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-slate-900">
                Thiết lập hạn mức tháng {thang}
              </h3>
              <form
                onSubmit={xuLyLuuHanMuc}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="number"
                  min={1}
                  step={1000}
                  value={nhapHanMuc}
                  onChange={(e) => setNhapHanMuc(e.target.value)}
                  placeholder="Ví dụ: 5000000"
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm w-44"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Lưu hạn mức
                </button>
                {tongQuan.han_muc !== null && (
                  <button
                    type="button"
                    onClick={xuLyXoaHanMuc}
                    className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-medium rounded-lg cursor-pointer"
                  >
                    Xóa hạn mức
                  </button>
                )}
              </form>
            </div>

            {tongQuan.han_muc !== null && (
              <div>
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>
                    Đã chi {dinhDangTien(tongQuan.tong_chi)} /{" "}
                    {dinhDangTien(tongQuan.han_muc)}
                  </span>
                  <span>
                    {Math.round((tongQuan.tong_chi / tongQuan.han_muc) * 100)}%
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      tongQuan.vuot_han_muc ? "bg-rose-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${phanTramChi}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="font-semibold text-slate-900 mb-3">
                Chi theo danh mục
              </h3>
              {tongQuan.chi_theo_danh_muc.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có khoản chi nào trong tháng này.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {tongQuan.chi_theo_danh_muc.map((dm) => (
                    <div
                      key={dm.danh_muc}
                      className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0 text-sm"
                    >
                      <span className="text-slate-700">
                        {tenDanhMucHienThi(dm.danh_muc)}
                      </span>
                      <span className="font-semibold text-rose-600">
                        {dinhDangTien(dm.tong_tien)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="font-semibold text-slate-900 mb-3">
                Thu theo danh mục
              </h3>
              {tongQuan.thu_theo_danh_muc.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có khoản thu nào trong tháng này.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {tongQuan.thu_theo_danh_muc.map((dm) => (
                    <div
                      key={dm.danh_muc}
                      className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0 text-sm"
                    >
                      <span className="text-slate-700">
                        {tenDanhMucHienThi(dm.danh_muc)}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {dinhDangTien(dm.tong_tien)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
