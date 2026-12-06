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
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center bg-[#0B0D10] p-4">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full bg-orange-500/10 blur-3xl" />

      <div className="relative w-full max-w-md bg-[#14171D] rounded-2xl border border-[#262B36] shadow-2xl shadow-black/50 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <LogoFinly kichThuoc="w-12 h-12" />
          <h1 className="text-2xl font-bold tracking-tight text-white mt-3">
            Finly
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Quản lý chi tiêu cá nhân theo tháng
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-[#0B0D10] p-1 rounded-xl border border-[#262B36] mb-6">
          <button
            type="button"
            onClick={() => {
              setCheDo("dang_nhap");
              setLoi("");
            }}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              cheDo === "dang_nhap"
                ? "bg-[#1A1E26] text-orange-400 border border-orange-500/25 shadow-sm"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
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
                ? "bg-[#1A1E26] text-orange-400 border border-orange-500/25 shadow-sm"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            Đăng ký
          </button>
        </div>

        {thongBao && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm">
            {thongBao}
          </div>
        )}

        {loi && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {loi}
          </div>
        )}

        <form onSubmit={xuLyGuiForm} className="flex flex-col gap-4">
          {cheDo === "dang_ky" && (
            <div>
              <label
                htmlFor="auth-ho-va-ten"
                className="block text-sm font-medium text-slate-300 mb-1.5"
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
                className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-slate-300 mb-1.5"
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
              className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
            />
          </div>

          <div>
            <label
              htmlFor="auth-mat-khau"
              className="block text-sm font-medium text-slate-300 mb-1.5"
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
              className="w-full px-3.5 py-2.5 bg-[#1A1E26] border border-[#262B36] rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={dangGui}
            className="mt-1 w-full py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-700 disabled:text-slate-400 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/20 transition cursor-pointer"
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
