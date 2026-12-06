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
import BoChonLuaChon from "./BoChonLuaChon";
import BoChonNgay from "./BoChonNgay";
import BoChonThang from "./BoChonThang";

const LUA_CHON_LOAI = [
  { value: "", label: "Thu & Chi" },
  { value: "thu", label: "Khoản thu" },
  { value: "chi", label: "Khoản chi" },
];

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

  const [idDangSua, setIdDangSua] = useState(null);
  const [loai, setLoai] = useState("chi");
  const [soTien, setSoTien] = useState("");
  const [danhMuc, setDanhMuc] = useState("an_uong");
  const [moTa, setMoTa] = useState("");
  const [ngay, setNgay] = useState(() => layNgayHomNay());

  const [locThang, setLocThang] = useState(() => layNgayHomNay().slice(0, 7));
  const [locNgaySo, setLocNgaySo] = useState(null);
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
    if (locThang) {
      if (locNgaySo !== null) {
        boLoc.ngay = `${locThang}-${String(locNgaySo).padStart(2, "0")}`;
      } else {
        boLoc.thang = locThang;
      }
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
  }, [locThang, locNgaySo, locLoai]);

  function xuLyDoiThangLoc(thangMoi) {
    setLocThang(thangMoi);
    if (locNgaySo !== null) {
      const [namStr, thangStr] = thangMoi.split("-");
      const soNgayToiDa = new Date(Number(namStr), Number(thangStr), 0).getDate();
      if (locNgaySo > soNgayToiDa) {
        setLocNgaySo(null);
      }
    }
  }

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
    setLoi("");
  }

  async function xuLyLuuGiaoDich(e) {
    e.preventDefault();
    setLoi("");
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
      } else {
        await themGiaoDich(token, payload);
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
    try {
      await xoaGiaoDich(token, idGiaoDich);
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
        <div className="finly-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-[#111827] mb-4">
            {idDangSua !== null ? "Sửa giao dịch" : "Thêm giao dịch mới"}
          </h3>

          {loi && (
            <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {loi}
            </div>
          )}

          <form onSubmit={xuLyLuuGiaoDich} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-1 bg-[#F1F3F6] p-1 rounded-xl">
              <button
                type="button"
                aria-pressed={loai === "chi"}
                onClick={() => doiLoaiForm("chi")}
                className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  loai === "chi"
                    ? "bg-white text-rose-600 shadow-sm"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                Khoản chi
              </button>
              <button
                type="button"
                aria-pressed={loai === "thu"}
                onClick={() => doiLoaiForm("thu")}
                className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  loai === "thu"
                    ? "bg-white text-emerald-600 shadow-sm"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                Khoản thu
              </button>
            </div>

            <div>
              <label
                htmlFor="gd-so-tien"
                className="block text-xs font-medium text-[#374151] mb-1.5"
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
                className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 tabular-nums focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827]"
              />
            </div>

            <div>
              <label
                htmlFor="gd-danh-muc"
                className="block text-xs font-medium text-[#374151] mb-1.5"
              >
                Danh mục
              </label>
              <BoChonLuaChon
                id="gd-danh-muc"
                ariaLabel="Danh mục"
                value={danhMuc}
                options={danhMucDangChon.map((ma) => ({
                  value: ma,
                  label: tenDanhMucHienThi(ma),
                }))}
                onChange={setDanhMuc}
                dayChieuRong
                nen="trang"
              />
            </div>

            <div>
              <label
                htmlFor="gd-ngay"
                className="block text-xs font-medium text-[#374151] mb-1.5"
              >
                Ngày phát sinh
              </label>
              <input
                id="gd-ngay"
                type="date"
                required
                value={ngay}
                onChange={(e) => setNgay(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827]"
              />
            </div>

            <div>
              <label
                htmlFor="gd-mo-ta"
                className="block text-xs font-medium text-[#374151] mb-1.5"
              >
                Mô tả (tùy chọn)
              </label>
              <input
                id="gd-mo-ta"
                type="text"
                value={moTa}
                onChange={(e) => setMoTa(e.target.value)}
                placeholder="Ví dụ: Ăn trưa cơm tấm"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827]"
              />
            </div>

            <div className="flex gap-2 mt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-medium rounded-xl shadow-sm transition cursor-pointer"
              >
                {idDangSua !== null ? "Cập nhật" : "Thêm giao dịch"}
              </button>
              {idDangSua !== null && (
                <button
                  type="button"
                  onClick={datLaiForm}
                  className="px-3.5 py-2.5 bg-[#F7F8FA] border border-[#EAECEF] hover:bg-[#EAECEF] text-[#374151] text-sm font-medium rounded-xl transition cursor-pointer"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="finly-card rounded-2xl p-3.5 flex flex-wrap items-center gap-2.5">
            <BoChonNgay
              thang={locThang}
              value={locNgaySo}
              onChange={setLocNgaySo}
            />

            <BoChonThang
              value={locThang}
              onChange={xuLyDoiThangLoc}
              canLe="trai"
            />

            <BoChonLuaChon
              ariaLabel="Lọc theo loại giao dịch"
              value={locLoai}
              options={LUA_CHON_LOAI}
              onChange={setLocLoai}
              canLe="trai"
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              taiDanhSach();
            }}
            className="finly-card rounded-2xl p-2.5 flex items-center gap-2"
          >
            <svg
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 ml-2 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              aria-label="Tìm trong mô tả"
              type="text"
              value={locTuKhoa}
              onChange={(e) => setLocTuKhoa(e.target.value)}
              placeholder="Tìm kiếm theo mô tả giao dịch..."
              className="flex-1 min-w-0 px-2 py-1.5 bg-transparent text-sm text-[#111827] placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 px-4 py-1.5 bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-medium rounded-xl transition cursor-pointer"
            >
              Tìm
            </button>
          </form>

          <div className="finly-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[#111827]">
                Danh sách giao dịch ({danhSach.length})
              </h3>
            </div>

            {dangTai ? (
              <p className="text-sm text-[#6B7280]">Đang tải danh sách...</p>
            ) : danhSach.length === 0 ? (
              <p className="text-sm text-[#6B7280] py-8 text-center">
                Không có giao dịch nào khớp bộ lọc hiện tại.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-[#EAECEF]">
                {danhSach.map((gd) => {
                  const mau = layMauDanhMuc(gd.danh_muc);
                  return (
                    <div
                      key={gd.id}
                      className="py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F7F8FA] -mx-2 px-2 rounded-xl transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${mau.nen}`}
                        >
                          <IconDanhMuc
                            maDanhMuc={gd.danh_muc}
                            className="w-5 h-5"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[#111827]">
                              {tenDanhMucHienThi(gd.danh_muc)}
                            </span>
                            <span className="text-xs text-[#6B7280] tabular-nums">
                              {gd.ngay}
                            </span>
                          </div>
                          <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                            {gd.mo_ta || "(Không có mô tả)"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-auto">
                        <span
                          className={`font-semibold text-sm tabular-nums mr-1 ${
                            gd.loai === "thu"
                              ? "text-emerald-600"
                              : "text-[#111827]"
                          }`}
                        >
                          {gd.loai === "thu" ? "+" : "-"}
                          {dinhDangTien(gd.so_tien)}
                        </span>
                        <button
                          type="button"
                          onClick={() => batDauSua(gd)}
                          className="text-xs px-2.5 py-1.5 bg-white border border-[#EAECEF] rounded-lg text-[#374151] hover:bg-[#F1F3F6] transition cursor-pointer"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => xuLyXoa(gd.id)}
                          className="text-xs px-2.5 py-1.5 bg-white border border-[#EAECEF] rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition cursor-pointer"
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
  );
}
