const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

export const TEN_DANH_MUC = {
  an_uong: "Ăn uống",
  nha_o: "Nhà ở",
  di_chuyen: "Di chuyển",
  mua_sam: "Mua sắm",
  giai_tri: "Giải trí",
  suc_khoe: "Sức khỏe",
  hoc_tap: "Học tập",
  chi_khac: "Chi khác",
  luong: "Lương",
  thuong: "Thưởng",
  dau_tu: "Đầu tư",
  thu_nhap_khac: "Thu nhập khác",
};

export function tenDanhMucHienThi(maDanhMuc) {
  return TEN_DANH_MUC[maDanhMuc] || maDanhMuc;
}

export function dinhDangTien(soTien) {
  if (soTien === null || soTien === undefined) {
    return "Chưa đặt";
  }
  return `${Number(soTien).toLocaleString("vi-VN")} đ`;
}

async function goiApi(duongDan, tuyChon = {}) {
  const { method = "GET", token = null, body = null } = tuyChon;
  const headers = {};
  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${duongDan}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) {
    const thongBao =
      typeof data.detail === "string"
        ? data.detail
        : "Co loi xay ra, vui long thu lai.";
    const loi = new Error(thongBao);
    loi.status = res.status;
    throw loi;
  }
  return data;
}

export function dangKy(email, hoVaTen, matKhau) {
  return goiApi("/api/v1/dang-ky", {
    method: "POST",
    body: { email, ho_va_ten: hoVaTen, mat_khau: matKhau },
  });
}

export function dangNhap(email, matKhau) {
  return goiApi("/api/v1/dang-nhap", {
    method: "POST",
    body: { email, mat_khau: matKhau },
  });
}

export function layDanhMuc() {
  return goiApi("/api/v1/danh-muc");
}

export function layDanhSachGiaoDich(token, boLoc = {}) {
  const params = new URLSearchParams();
  if (boLoc.thang) params.set("thang", boLoc.thang);
  if (boLoc.ngay) params.set("ngay", boLoc.ngay);
  if (boLoc.loai) params.set("loai", boLoc.loai);
  if (boLoc.danh_muc) params.set("danh_muc", boLoc.danh_muc);
  if (boLoc.tu_khoa) params.set("tu_khoa", boLoc.tu_khoa);
  const query = params.toString();
  const duongDan = query ? `/api/v1/giao-dich?${query}` : "/api/v1/giao-dich";
  return goiApi(duongDan, { token });
}

export function themGiaoDich(token, duLieu) {
  return goiApi("/api/v1/giao-dich", {
    method: "POST",
    token,
    body: duLieu,
  });
}

export function suaGiaoDich(token, idGiaoDich, duLieu) {
  return goiApi(`/api/v1/giao-dich/${idGiaoDich}`, {
    method: "PUT",
    token,
    body: duLieu,
  });
}

export function xoaGiaoDich(token, idGiaoDich) {
  return goiApi(`/api/v1/giao-dich/${idGiaoDich}`, {
    method: "DELETE",
    token,
  });
}

export function datHanMuc(token, thang, soTienHanMuc) {
  return goiApi(`/api/v1/han-muc/${thang}`, {
    method: "PUT",
    token,
    body: { so_tien_han_muc: soTienHanMuc },
  });
}

export function xoaHanMuc(token, thang) {
  return goiApi(`/api/v1/han-muc/${thang}`, {
    method: "DELETE",
    token,
  });
}

export function layTongQuanThang(token, thang) {
  return goiApi(`/api/v1/tong-quan/${thang}`, { token });
}

export function layBaoCaoTietKiem(token) {
  return goiApi("/api/v1/tiet-kiem", { token });
}
