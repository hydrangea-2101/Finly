from app.repositories import giao_dich as repo_giao_dich
from app.repositories import han_muc as repo_han_muc
from app.schemas.bao_cao import (
    BaoCaoTietKiem,
    ThongKeDanhMuc,
    TietKiemTheoThang,
    TongQuanThang,
)
from app.services import danh_muc as svc_danh_muc


def lay_tong_quan_thang(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
) -> TongQuanThang:
    thang_chuan, tu_ngay, den_ngay_truoc = svc_danh_muc.phan_tich_thang(thang)
    cac_nhom = repo_giao_dich.tong_hop_theo_danh_muc_trong_khoang(
        db_url=db_url,
        nguoi_dung_id=nguoi_dung_id,
        tu_ngay=tu_ngay,
        den_ngay_truoc=den_ngay_truoc,
    )

    tong_thu = 0
    tong_chi = 0
    chi_theo_danh_muc: list[ThongKeDanhMuc] = []
    thu_theo_danh_muc: list[ThongKeDanhMuc] = []

    for nhom in cac_nhom:
        muc: ThongKeDanhMuc = {
            "danh_muc": nhom["danh_muc"],
            "tong_tien": nhom["tong_tien"],
        }
        if nhom["loai"] == "thu":
            tong_thu += nhom["tong_tien"]
            thu_theo_danh_muc.append(muc)
        elif nhom["loai"] == "chi":
            tong_chi += nhom["tong_tien"]
            chi_theo_danh_muc.append(muc)

    chenh_lech = tong_thu - tong_chi
    ban_ghi_han_muc = repo_han_muc.lay_han_muc(db_url, nguoi_dung_id, thang_chuan)

    han_muc_so_tien: int | None = None
    con_lai_trong_han_muc: int | None = None
    vuot_han_muc = False
    if ban_ghi_han_muc is not None:
        han_muc_so_tien = ban_ghi_han_muc["so_tien_han_muc"]
        con_lai_trong_han_muc = han_muc_so_tien - tong_chi
        vuot_han_muc = tong_chi > han_muc_so_tien

    return {
        "thang": thang_chuan,
        "tong_thu": tong_thu,
        "tong_chi": tong_chi,
        "chenh_lech": chenh_lech,
        "han_muc": han_muc_so_tien,
        "con_lai_trong_han_muc": con_lai_trong_han_muc,
        "vuot_han_muc": vuot_han_muc,
        "chi_theo_danh_muc": chi_theo_danh_muc,
        "thu_theo_danh_muc": thu_theo_danh_muc,
    }


def lay_bao_cao_tiet_kiem(
    db_url: str,
    nguoi_dung_id: int,
) -> BaoCaoTietKiem:
    cac_nhom = repo_giao_dich.tong_hop_theo_thang(db_url, nguoi_dung_id)

    gom_thang: dict[str, dict[str, int]] = {}
    for nhom in cac_nhom:
        thang = nhom["thang"]
        if thang not in gom_thang:
            gom_thang[thang] = {"thu": 0, "chi": 0}
        if nhom["loai"] == "thu":
            gom_thang[thang]["thu"] += nhom["tong_tien"]
        elif nhom["loai"] == "chi":
            gom_thang[thang]["chi"] += nhom["tong_tien"]

    tong_tiet_kiem = 0
    chi_tiet: list[TietKiemTheoThang] = []
    for thang, so_lieu in gom_thang.items():
        tong_thu = so_lieu["thu"]
        tong_chi = so_lieu["chi"]
        chenh_lech = tong_thu - tong_chi
        tong_tiet_kiem += chenh_lech
        chi_tiet.append(
            {
                "thang": thang,
                "tong_thu": tong_thu,
                "tong_chi": tong_chi,
                "chenh_lech": chenh_lech,
            }
        )

    return {
        "tong_tiet_kiem": tong_tiet_kiem,
        "chi_tiet_theo_thang": chi_tiet,
    }
