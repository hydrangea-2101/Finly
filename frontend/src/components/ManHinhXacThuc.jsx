import { useState } from "react";
import { dangKy, dangNhap } from "../api/finlyApi";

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
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-emerald-700">Finly</h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý chi tiêu cá nhân theo tháng
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setCheDo("dang_nhap");
              setLoi("");
            }}
            className={`py-2 rounded-lg text-sm font-medium transition ${
              cheDo === "dang_nhap"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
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
            className={`py-2 rounded-lg text-sm font-medium transition ${
              cheDo === "dang_ky"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Đăng ký
          </button>
        </div>

        {thongBao && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {thongBao}
          </div>
        )}

        {loi && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {loi}
          </div>
        )}

        <form onSubmit={xuLyGuiForm} className="flex flex-col gap-4">
          {cheDo === "dang_ky" && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Họ và tên
              </label>
              <input
                type="text"
                required
                value={hoVaTen}
                onChange={(e) => setHoVaTen(e.target.value)}
                placeholder="Nguyễn Văn An"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="an@example.com"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={dangGui}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-medium rounded-lg transition cursor-pointer"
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
