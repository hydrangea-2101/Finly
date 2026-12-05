import { useState } from "react";
import ManHinhXacThuc from "./components/ManHinhXacThuc";
import TabThuChi from "./components/TabThuChi";
import TabTietKiem from "./components/TabTietKiem";
import TabTongQuan from "./components/TabTongQuan";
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
        {tabDangChon === "tong_quan" && (
          <TabTongQuan token={phien.token} onHetPhien={xuLyDangXuat} />
        )}
        {tabDangChon === "thu_chi" && (
          <TabThuChi token={phien.token} onHetPhien={xuLyDangXuat} />
        )}
        {tabDangChon === "tiet_kiem" && (
          <TabTietKiem token={phien.token} onHetPhien={xuLyDangXuat} />
        )}
      </main>
    </div>
  );
}
