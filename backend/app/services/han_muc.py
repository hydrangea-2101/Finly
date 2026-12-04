from app.repositories import han_muc as repo_han_muc
from app.schemas.bao_cao import HanMucThang
from app.services import danh_muc as svc_danh_muc


def dat_han_muc(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
    so_tien_han_muc: int,
) -> HanMucThang:
    thang_chuan, _, _ = svc_danh_muc.phan_tich_thang(thang)
    if isinstance(so_tien_han_muc, bool) or so_tien_han_muc <= 0:
        raise ValueError("So tien han muc phai lon hon 0.")
    return repo_han_muc.dat_han_muc(
        db_url=db_url,
        nguoi_dung_id=nguoi_dung_id,
        thang=thang_chuan,
        so_tien_han_muc=so_tien_han_muc,
    )


def xoa_han_muc(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
) -> None:
    thang_chuan, _, _ = svc_danh_muc.phan_tich_thang(thang)
    da_xoa = repo_han_muc.xoa_han_muc(db_url, nguoi_dung_id, thang_chuan)
    if not da_xoa:
        raise LookupError("Thang nay chua dat han muc.")
