from datetime import date

from app.repositories import giao_dich as repo_giao_dich
from app.schemas.giao_dich import GiaoDich, GiaoDichLuuTru
from app.services import danh_muc as svc_danh_muc
from app.services.loi import LoiKhongCoQuyen


def _an_nguoi_dung_id(gd: GiaoDichLuuTru) -> GiaoDich:
    return {
        "id": gd["id"],
        "loai": gd["loai"],
        "so_tien": gd["so_tien"],
        "danh_muc": gd["danh_muc"],
        "mo_ta": gd["mo_ta"],
        "ngay": gd["ngay"],
    }


def _kiem_tra_so_tien(so_tien: int) -> int:
    if isinstance(so_tien, bool) or so_tien <= 0:
        raise ValueError("So tien phai lon hon 0.")
    return so_tien


def _kiem_tra_id_giao_dich(id_giao_dich: int) -> int:
    if isinstance(id_giao_dich, bool) or id_giao_dich <= 0:
        raise ValueError("ID giao dich khong hop le.")
    return id_giao_dich


def them_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    loai: str,
    so_tien: int,
    danh_muc: str,
    mo_ta: str,
    ngay: str,
) -> int:
    loai_chuan, danh_muc_chuan = svc_danh_muc.kiem_tra_loai_va_danh_muc(loai, danh_muc)
    so_tien_chuan = _kiem_tra_so_tien(so_tien)
    ngay_chuan = svc_danh_muc.phan_tich_ngay(ngay)
    mo_ta_chuan = mo_ta.strip()

    return repo_giao_dich.them_giao_dich(
        db_url=db_url,
        nguoi_dung_id=nguoi_dung_id,
        loai=loai_chuan,
        so_tien=so_tien_chuan,
        danh_muc=danh_muc_chuan,
        mo_ta=mo_ta_chuan,
        ngay=ngay_chuan,
    )


def lay_chi_tiet_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    id_giao_dich: int,
) -> GiaoDich:
    id_chuan = _kiem_tra_id_giao_dich(id_giao_dich)
    gd = repo_giao_dich.lay_theo_id(db_url, id_chuan)
    if gd is None:
        raise LookupError("Khong tim thay giao dich.")
    if gd["nguoi_dung_id"] != nguoi_dung_id:
        raise LoiKhongCoQuyen("Ban khong co quyen truy cap giao dich nay.")
    return _an_nguoi_dung_id(gd)


def lay_danh_sach_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    thang: str | None = None,
    ngay: str | None = None,
    loai: str | None = None,
    danh_muc: str | None = None,
    tu_khoa: str | None = None,
) -> list[GiaoDich]:
    if thang is not None and ngay is not None:
        raise ValueError("Khong duoc loc dong thoi ca thang va ngay.")

    tu_ngay: date | None = None
    den_ngay_truoc: date | None = None
    ngay_loc: date | None = None
    loai_loc: str | None = None
    danh_muc_loc: str | None = None
    tu_khoa_loc: str | None = None

    if thang is not None:
        _, tu_ngay, den_ngay_truoc = svc_danh_muc.phan_tich_thang(thang)
    if ngay is not None:
        ngay_loc = svc_danh_muc.phan_tich_ngay(ngay)
    if loai is not None and danh_muc is not None:
        loai_loc, danh_muc_loc = svc_danh_muc.kiem_tra_loai_va_danh_muc(loai, danh_muc)
    elif loai is not None:
        loai_loc = svc_danh_muc.kiem_tra_loai(loai)
    elif danh_muc is not None:
        danh_muc_loc = svc_danh_muc.kiem_tra_danh_muc_hop_le(danh_muc)

    if tu_khoa is not None:
        tu_khoa_chuan = tu_khoa.strip()
        if not tu_khoa_chuan:
            raise ValueError("Tu khoa tim kiem khong duoc de trong.")
        tu_khoa_loc = tu_khoa_chuan

    cac_gd = repo_giao_dich.lay_danh_sach(
        db_url=db_url,
        nguoi_dung_id=nguoi_dung_id,
        tu_ngay=tu_ngay,
        den_ngay_truoc=den_ngay_truoc,
        ngay=ngay_loc,
        loai=loai_loc,
        danh_muc=danh_muc_loc,
        tu_khoa=tu_khoa_loc,
    )
    ket_qua: list[GiaoDich] = []
    for gd in cac_gd:
        ket_qua.append(_an_nguoi_dung_id(gd))
    return ket_qua


def sua_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    id_giao_dich: int,
    loai: str,
    so_tien: int,
    danh_muc: str,
    mo_ta: str,
    ngay: str,
) -> None:
    id_chuan = _kiem_tra_id_giao_dich(id_giao_dich)
    loai_chuan, danh_muc_chuan = svc_danh_muc.kiem_tra_loai_va_danh_muc(loai, danh_muc)
    so_tien_chuan = _kiem_tra_so_tien(so_tien)
    ngay_chuan = svc_danh_muc.phan_tich_ngay(ngay)
    mo_ta_chuan = mo_ta.strip()

    gd = repo_giao_dich.lay_theo_id(db_url, id_chuan)
    if gd is None:
        raise LookupError("Khong tim thay giao dich.")
    if gd["nguoi_dung_id"] != nguoi_dung_id:
        raise LoiKhongCoQuyen("Ban khong co quyen sua giao dich nay.")

    repo_giao_dich.cap_nhat_giao_dich(
        db_url=db_url,
        id_giao_dich=id_chuan,
        nguoi_dung_id=nguoi_dung_id,
        loai=loai_chuan,
        so_tien=so_tien_chuan,
        danh_muc=danh_muc_chuan,
        mo_ta=mo_ta_chuan,
        ngay=ngay_chuan,
    )


def xoa_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    id_giao_dich: int,
) -> None:
    id_chuan = _kiem_tra_id_giao_dich(id_giao_dich)
    gd = repo_giao_dich.lay_theo_id(db_url, id_chuan)
    if gd is None:
        raise LookupError("Khong tim thay giao dich.")
    if gd["nguoi_dung_id"] != nguoi_dung_id:
        raise LoiKhongCoQuyen("Ban khong co quyen xoa giao dich nay.")

    repo_giao_dich.xoa_giao_dich(db_url, id_chuan, nguoi_dung_id)
