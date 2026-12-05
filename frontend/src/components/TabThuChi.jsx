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

  // Form them / sua
  const [idDangSua, setIdDangSua] = useState(null);
  const [loai, setLoai] = useState("chi");
  const [soTien, setSoTien] = useState("");
  const [danhMuc, setDanhMuc] = useState("an_uong");
  const [moTa, setMoTa] = useState("");
  const [ngay, setNgay] = useState(() => layNgayHomNay());

  // Bo loc danh sach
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          {idDangSua !== null ? "Sửa giao dịch" : "Thêm thu / chi mới"}
        </h2>

        {loi && (
          <div className="mb-3 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {loi}
          </div>
        )}
        {thongBao && (
          <div className="mb-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {thongBao}
          </div>
        )}

        <form onSubmit={xuLyLuuGiaoDich} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => doiLoaiForm("chi")}
              className={`py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                loai === "chi"
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Khoản chi
            </button>
            <button
              type="button"
              onClick={() => doiLoaiForm("thu")}
              className={`py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                loai === "thu"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              Khoản thu
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Số tiền (VNĐ)
            </label>
            <input
              type="number"
              required
              min={1}
              value={soTien}
              onChange={(e) => setSoTien(e.target.value)}
              placeholder="50000"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Danh mục
            </label>
            <select
              value={danhMuc}
              onChange={(e) => setDanhMuc(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {danhMucDangChon.map((ma) => (
                <option key={ma} value={ma}>
                  {tenDanhMucHienThi(ma)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Ngày phát sinh
            </label>
            <input
              type="date"
              required
              value={ngay}
              onChange={(e) => setNgay(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mô tả (tùy chọn)
            </label>
            <input
              type="text"
              value={moTa}
              onChange={(e) => setMoTa(e.target.value)}
              placeholder="Ví dụ: Ăn trưa cơm tấm"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="flex gap-2 mt-1">
            <button
              type="submit"
              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              {idDangSua !== null ? "Cập nhật" : "Thêm giao dịch"}
            </button>
            {idDangSua !== null && (
              <button
                type="button"
                onClick={datLaiForm}
                className="px-3 py-2 border border-slate-300 text-slate-700 text-sm rounded-lg cursor-pointer"
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
          <select
            value={kieuLocThoiGian}
            onChange={(e) => setKieuLocThoiGian(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="thang">Theo tháng</option>
            <option value="ngay">Theo ngày</option>
            <option value="tat_ca">Tất cả</option>
          </select>

          {kieuLocThoiGian === "thang" && (
            <input
              type="month"
              value={locThang}
              onChange={(e) => setLocThang(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
          )}
          {kieuLocThoiGian === "ngay" && (
            <input
              type="date"
              value={locNgay}
              onChange={(e) => setLocNgay(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
          )}

          <select
            value={locLoai}
            onChange={(e) => setLocLoai(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">Cả thu & chi</option>
            <option value="chi">Chỉ khoản chi</option>
            <option value="thu">Chỉ khoản thu</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              taiDanhSach();
            }}
            className="flex items-center gap-2 flex-1 min-w-44"
          >
            <input
              type="text"
              value={locTuKhoa}
              onChange={(e) => setLocTuKhoa(e.target.value)}
              placeholder="Tìm trong mô tả..."
              className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white text-sm rounded-lg cursor-pointer"
            >
              Tìm
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-3">
            Danh sách giao dịch ({danhSach.length})
          </h3>

          {dangTai ? (
            <p className="text-sm text-slate-500">Đang tải danh sách...</p>
          ) : danhSach.length === 0 ? (
            <p className="text-sm text-slate-500">
              Không có giao dịch nào khớp bộ lọc hiện tại.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-slate-100">
              {danhSach.map((gd) => (
                <div
                  key={gd.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          gd.loai === "thu"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {tenDanhMucHienThi(gd.danh_muc)}
                      </span>
                      <span className="text-xs text-slate-500">{gd.ngay}</span>
                    </div>
                    <p className="text-sm text-slate-800 mt-1">
                      {gd.mo_ta || "(Không có mô tả)"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`font-semibold text-sm ${
                        gd.loai === "thu"
                          ? "text-emerald-700"
                          : "text-rose-600"
                      }`}
                    >
                      {gd.loai === "thu" ? "+" : "-"}
                      {dinhDangTien(gd.so_tien)}
                    </span>
                    <button
                      type="button"
                      onClick={() => batDauSua(gd)}
                      className="text-xs px-2.5 py-1 border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => xuLyXoa(gd.id)}
                      className="text-xs px-2.5 py-1 border border-rose-200 rounded-md text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
