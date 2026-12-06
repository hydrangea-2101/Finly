import { useEffect, useState } from "react";
import {
  dinhDangTien,
  layDanhMuc,
  layDanhSachGiaoDich,
  suaGiaoDich,
  tenDanhMucHienThi,
  themGiaoDich,
  xoaGiaoDich,
} from "../api/finlyApi";
import { IconDanhMuc, layMauDanhMuc } from "./BieuTuong";

function layNgayHomNay() {
  const homNay = new Date();
  const nam = homNay.getFullYear();
  const thang = String(homNay.getMonth() + 1).padStart(2, "0");
  const ngay = String(homNay.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
}

export default function TabThuChi({ token, onHetPhien }) {
  const [danhMucHeThong, setDanhMucHeThong] = useState({ chi: [], thu: [] });
  const [danhSach, setDanhSach] = useState([]);
  const [dangTai, setDangTai] = useState(false);
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");

  const [idDangSua, setIdDangSua] = useState(null);
  const [loai, setLoai] = useState("chi");
  const [soTien, setSoTien] = useState("");
  const [danhMuc, setDanhMuc] = useState("an_uong");
  const [moTa, setMoTa] = useState("");
  const [ngay, setNgay] = useState(() => layNgayHomNay());

  const [kieuLocThoiGian, setKieuLocThoiGian] = useState("thang");
  const [locThang, setLocThang] = useState(() => layNgayHomNay().slice(0, 7));
  const [locNgay, setLocNgay] = useState(() => layNgayHomNay());
  const [locLoai, setLocLoai] = useState("");
  const [locTuKhoa, setLocTuKhoa] = useState("");

  useEffect(() => {
    async function taiDanhMuc() {
      try {
        const dm = await layDanhMuc();
        setDanhMucHeThong(dm);
      } catch (err) {
        setLoi(err.message);
      }
    }
    taiDanhMuc();
  }, []);

  async function taiDanhSach() {
    setDangTai(true);
    setLoi("");
    const boLoc = {};
    if (kieuLocThoiGian === "thang" && locThang) {
      boLoc.thang = locThang;
    }
    if (kieuLocThoiGian === "ngay" && locNgay) {
      boLoc.ngay = locNgay;
    }
    if (locLoai) {
      boLoc.loai = locLoai;
    }
    if (locTuKhoa.trim()) {
      boLoc.tu_khoa = locTuKhoa.trim();
    }

    try {
      const ds = await layDanhSachGiaoDich(token, boLoc);
      setDanhSach(ds);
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
    taiDanhSach();
  }, [kieuLocThoiGian, locThang, locNgay, locLoai]);

  function doiLoaiForm(loaiMoi) {
    setLoai(loaiMoi);
    const dsDanhMuc = danhMucHeThong[loaiMoi] || [];
    if (dsDanhMuc.length > 0 && !dsDanhMuc.includes(danhMuc)) {
      setDanhMuc(dsDanhMuc[0]);
    }
  }

  function datLaiForm() {
    setIdDangSua(null);
    setLoai("chi");
    setSoTien("");
    setDanhMuc(danhMucHeThong.chi[0] || "an_uong");
    setMoTa("");
    setNgay(layNgayHomNay());
  }

  function batDauSua(gd) {
    setIdDangSua(gd.id);
    setLoai(gd.loai);
    setSoTien(String(gd.so_tien));
    setDanhMuc(gd.danh_muc);
    setMoTa(gd.mo_ta);
    setNgay(gd.ngay);
    setThongBao("");
    setLoi("");
  }

  async function xuLyLuuGiaoDich(e) {
    e.preventDefault();
    setLoi("");
    setThongBao("");
    const giaTriTien = Number(soTien);
    if (!Number.isInteger(giaTriTien) || giaTriTien <= 0) {
      setLoi("Số tiền phải là số nguyên lớn hơn 0.");
      return;
    }
    const payload = {
      loai,
      so_tien: giaTriTien,
      danh_muc: danhMuc,
      mo_ta: moTa,
      ngay,
    };
    try {
      if (idDangSua !== null) {
        await suaGiaoDich(token, idDangSua, payload);
        setThongBao("Đã cập nhật giao dịch.");
      } else {
        await themGiaoDich(token, payload);
        setThongBao("Đã thêm giao dịch mới.");
      }
      datLaiForm();
      await taiDanhSach();
    } catch (err) {
      if (err.status === 401) {
        onHetPhien();
        return;
      }
      setLoi(err.message);
    }
  }

  async function xuLyXoa(idGiaoDich) {
    setLoi("");
    setThongBao("");
    try {
      await xoaGiaoDich(token, idGiaoDich);
      setThongBao("Đã xóa giao dịch.");
      if (idDangSua === idGiaoDich) {
        datLaiForm();
      }
      await taiDanhSach();
    } catch (err) {
      if (err.status === 401) {
        onHetPhien();
        return;
      }
      setLoi(err.message);
    }
  }

  const danhMucDangChon = danhMucHeThong[loai] || [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Quản lý thu chi
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">
          Ghi chép giao dịch hằng ngày, lọc theo thời gian và tìm kiếm nhanh
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5">
          <h3 className="text-base font-semibold text-white mb-4">
            {idDangSua !== null ? "Sửa giao dịch" : "Thêm thu / chi mới"}
          </h3>

          {loi && (
            <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              {loi}
            </div>
          )}
          {thongBao && (
            <div className="mb-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
              {thongBao}
            </div>
          )}

          <form onSubmit={xuLyLuuGiaoDich} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-2 bg-[#0B0D10] p-1 rounded-xl border border-[#262B36]">
              <button
                type="button"
                aria-pressed={loai === "chi"}
                onClick={() => doiLoaiForm("chi")}
                className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
                  loai === "chi"
                    ? "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                Khoản chi
              </button>
              <button
                type="button"
                aria-pressed={loai === "thu"}
                onClick={() => doiLoaiForm("thu")}
                className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  loai === "thu"
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                Khoản thu
              </button>
            </div>

            <div>
              <label
                htmlFor="gd-so-tien"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Số tiền (VNĐ)
              </label>
              <input
                id="gd-so-tien"
                type="number"
                required
                min={1}
                step={1}
                value={soTien}
                onChange={(e) => setSoTien(e.target.value)}
                placeholder="50000"
                className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 placeholder-slate-500 tabular-nums focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="gd-danh-muc"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Danh mục
              </label>
              <select
                id="gd-danh-muc"
                value={danhMuc}
                onChange={(e) => setDanhMuc(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              >
                {danhMucDangChon.map((ma) => (
                  <option key={ma} value={ma} className="bg-[#14171D]">
                    {tenDanhMucHienThi(ma)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="gd-ngay"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Ngày phát sinh
              </label>
              <input
                id="gd-ngay"
                type="date"
                required
                value={ngay}
                onChange={(e) => setNgay(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="gd-mo-ta"
                className="block text-sm font-medium text-slate-300 mb-1.5"
              >
                Mô tả (tùy chọn)
              </label>
              <input
                id="gd-mo-ta"
                type="text"
                value={moTa}
                onChange={(e) => setMoTa(e.target.value)}
                placeholder="Ví dụ: Ăn trưa cơm tấm"
                className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>

            <div className="flex gap-2 mt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-xl shadow-sm shadow-orange-500/20 transition cursor-pointer"
              >
                {idDangSua !== null ? "Cập nhật" : "Thêm giao dịch"}
              </button>
              {idDangSua !== null && (
                <button
                  type="button"
                  onClick={datLaiForm}
                  className="px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] hover:bg-[#222733] text-slate-300 text-sm font-medium rounded-xl transition cursor-pointer"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-4 flex flex-wrap items-center gap-3">
            <select
              aria-label="Kiểu lọc thời gian"
              value={kieuLocThoiGian}
              onChange={(e) => setKieuLocThoiGian(e.target.value)}
              className="px-3 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500"
            >
              <option value="thang" className="bg-[#14171D]">
                Theo tháng
              </option>
              <option value="ngay" className="bg-[#14171D]">
                Theo ngày
              </option>
              <option value="tat_ca" className="bg-[#14171D]">
                Tất cả
              </option>
            </select>

            {kieuLocThoiGian === "thang" && (
              <input
                aria-label="Lọc theo tháng"
                type="month"
                value={locThang}
                onChange={(e) => setLocThang(e.target.value)}
                className="px-3 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500"
              />
            )}
            {kieuLocThoiGian === "ngay" && (
              <input
                aria-label="Lọc theo ngày"
                type="date"
                value={locNgay}
                onChange={(e) => setLocNgay(e.target.value)}
                className="px-3 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500"
              />
            )}

            <select
              aria-label="Lọc theo loại giao dịch"
              value={locLoai}
              onChange={(e) => setLocLoai(e.target.value)}
              className="px-3 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 focus:outline-none focus:border-orange-500"
            >
              <option value="" className="bg-[#14171D]">
                Cả thu & chi
              </option>
              <option value="chi" className="bg-[#14171D]">
                Chỉ khoản chi
              </option>
              <option value="thu" className="bg-[#14171D]">
                Chỉ khoản thu
              </option>
            </select>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                taiDanhSach();
              }}
              className="flex items-center gap-2 flex-1 min-w-0 w-full sm:w-auto"
            >
              <input
                aria-label="Tìm trong mô tả"
                type="text"
                value={locTuKhoa}
                onChange={(e) => setLocTuKhoa(e.target.value)}
                placeholder="Tìm trong mô tả..."
                className="flex-1 min-w-0 px-3 py-2 bg-[#1A1E26] border border-[#262B36] rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="shrink-0 px-3.5 py-2 bg-[#222733] hover:bg-[#2C3344] border border-[#2F3646] text-slate-100 text-sm font-medium rounded-xl transition cursor-pointer"
              >
                Tìm
              </button>
            </form>
          </div>

          <div className="bg-[#14171D] border border-[#262B36] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">
                Danh sách giao dịch ({danhSach.length})
              </h3>
            </div>

            {dangTai ? (
              <p className="text-sm text-slate-400">Đang tải danh sách...</p>
            ) : danhSach.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">
                Không có giao dịch nào khớp bộ lọc hiện tại.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-[#262B36]/80">
                {danhSach.map((gd) => {
                  const mau = layMauDanhMuc(gd.danh_muc);
                  return (
                    <div
                      key={gd.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#1A1E26]/40 -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${mau.nen}`}
                        >
                          <IconDanhMuc maDanhMuc={gd.danh_muc} className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-100">
                              {tenDanhMucHienThi(gd.danh_muc)}
                            </span>
                            <span className="text-xs text-slate-500 tabular-nums">
                              {gd.ngay}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">
                            {gd.mo_ta || "(Không có mô tả)"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 ml-auto">
                        <span
                          className={`font-bold text-sm tabular-nums ${
                            gd.loai === "thu"
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }`}
                        >
                          {gd.loai === "thu" ? "+" : "-"}
                          {dinhDangTien(gd.so_tien)}
                        </span>
                        <button
                          type="button"
                          onClick={() => batDauSua(gd)}
                          className="text-xs px-2.5 py-1.5 bg-[#1A1E26] border border-[#262B36] rounded-lg text-slate-300 hover:text-white hover:border-slate-500 transition cursor-pointer"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => xuLyXoa(gd.id)}
                          className="text-xs px-2.5 py-1.5 bg-rose-500/10 border border-rose-500/25 rounded-lg text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
