import { useState } from "react";
import ManHinhXacThuc from "./components/ManHinhXacThuc";
import ThanhDieuHuong from "./components/ThanhDieuHuong";

const KHOA_LUU_PHIEN = "finly_phien";

function docPhienDaLuu() {
  try {
    const chuoi = localStorage.getItem(KHOA_LUU_PHIEN);
    if (!chuoi) {
      return null;
    }
    const duLieu = JSON.parse(chuoi);
    if (duLieu && duLieu.token) {
      return duLieu;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [phien, setPhien] = useState(() => docPhienDaLuu());
  const [tabDangChon, setTabDangChon] = useState("tong_quan");

  function xuLyDangNhapThanhCong(duLieuDangNhap) {
    localStorage.setItem(KHOA_LUU_PHIEN, JSON.stringify(duLieuDangNhap));
    setPhien(duLieuDangNhap);
    setTabDangChon("tong_quan");
  }

  function xuLyDangXuat() {
    localStorage.removeItem(KHOA_LUU_PHIEN);
    setPhien(null);
  }

  if (!phien) {
    return <ManHinhXacThuc onDangNhapThanhCong={xuLyDangNhapThanhCong} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <ThanhDieuHuong
        nguoiDung={phien}
        tabDangChon={tabDangChon}
        onChonTab={setTabDangChon}
        onDangXuat={xuLyDangXuat}
      />

      <main className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-600">
          Đang mở tab: <strong>{tabDangChon}</strong> (nội dung chi tiết sẽ gắn
          ở PR 11).
        </div>
      </main>
    </div>
  );
}
