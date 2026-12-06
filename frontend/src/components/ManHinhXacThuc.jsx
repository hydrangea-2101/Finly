import { useState } from "react";
import { dangKy, dangNhap } from "../api/finlyApi";
import { LogoFinly } from "./BieuTuong";

export default function ManHinhXacThuc({ onDangNhapThanhCong }) {
  const [cheDo, setCheDo] = useState("dang_nhap");
  const [email, setEmail] = useState("");
  const [hoVaTen, setHoVaTen] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [loi, setLoi] = useState("");
  const [thongBao, setThongBao] = useState("");
  const [dangGui, setDangGui] = useState(false);

  async function xuLyGuiForm(e) {
    e.preventDefault();
    setLoi("");
    setThongBao("");
    setDangGui(true);

    try {
      if (cheDo === "dang_ky") {
        await dangKy(email, hoVaTen, matKhau);
        setThongBao("Đăng ký thành công! Bạn có thể đăng nhập ngay.");
        setMatKhau("");
        setCheDo("dang_nhap");
      } else {
        const ketQua = await dangNhap(email, matKhau);
        onDangNhapThanhCong(ketQua);
      }
    } catch (err) {
      setLoi(err.message || "Không thể kết nối tới máy chủ Finly.");
    } finally {
      setDangGui(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EAECEF] shadow-[0_8px_30px_rgba(16,24,40,0.06)] p-7 sm:p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <LogoFinly kichThuoc="w-11 h-11" />
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] mt-3.5">
            Finly
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Quản lý chi tiêu cá nhân tinh gọn
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 bg-[#F1F3F6] p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setCheDo("dang_nhap");
              setLoi("");
            }}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              cheDo === "dang_nhap"
                ? "bg-white text-[#111827] shadow-sm"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setCheDo("dang_ky");
              setLoi("");
              setThongBao("");
            }}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              cheDo === "dang_ky"
                ? "bg-white text-[#111827] shadow-sm"
                : "text-[#6B7280] hover:text-[#111827]"
            }`}
          >
            Đăng ký
          </button>
        </div>

        {thongBao && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {thongBao}
          </div>
        )}

        {loi && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {loi}
          </div>
        )}

        <form onSubmit={xuLyGuiForm} className="flex flex-col gap-4">
          {cheDo === "dang_ky" && (
            <div>
              <label
                htmlFor="auth-ho-va-ten"
                className="block text-sm font-medium text-[#374151] mb-1.5"
              >
                Họ và tên
              </label>
              <input
                id="auth-ho-va-ten"
                name="ho_va_ten"
                type="text"
                autoComplete="name"
                required
                value={hoVaTen}
                onChange={(e) => setHoVaTen(e.target.value)}
                placeholder="Nguyễn Văn An"
                className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-[#374151] mb-1.5"
            >
              Email
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="an@example.com"
              className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition"
            />
          </div>

          <div>
            <label
              htmlFor="auth-mat-khau"
              className="block text-sm font-medium text-[#374151] mb-1.5"
            >
              Mật khẩu
            </label>
            <input
              id="auth-mat-khau"
              name="mat_khau"
              type="password"
              autoComplete={
                cheDo === "dang_ky" ? "new-password" : "current-password"
              }
              required
              minLength={6}
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full px-3.5 py-2.5 bg-white border border-[#D1D5DB] rounded-xl text-sm text-[#111827] placeholder-slate-400 focus:outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition"
            />
          </div>

          <button
            type="submit"
            disabled={dangGui}
            className="mt-1 w-full py-2.5 bg-[#111827] hover:bg-[#1F2937] disabled:bg-slate-300 text-white text-sm font-medium rounded-xl shadow-sm transition cursor-pointer"
          >
            {dangGui
              ? "Đang xử lý..."
              : cheDo === "dang_ky"
                ? "Tạo tài khoản"
                : "Vào Finly"}
          </button>
        </form>
      </div>
    </div>
  );
}
