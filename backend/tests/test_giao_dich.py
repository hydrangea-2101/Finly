import os

import pytest

from app.repositories import ket_noi
from app.services import danh_muc, giao_dich, tai_khoan
from app.services.loi import LoiKhongCoQuyen


def _chuan_bi_db() -> tuple[str, int, int]:
    db_url = os.environ.get("TEST_DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong TEST_DATABASE_URL.")
    ket_noi.khoi_tao_db(db_url)
    ket_noi.xoa_sach_du_lieu(db_url)
    u1 = tai_khoan.dang_ky(db_url, "an@example.com", "An", "123456")["id"]
    u2 = tai_khoan.dang_ky(db_url, "binh@example.com", "Binh", "123456")["id"]
    return db_url, u1, u2


def test_lay_danh_muc_co_san() -> None:
    ds = danh_muc.lay_danh_muc()
    assert "an_uong" in ds["chi"]
    assert "chi_khac" in ds["chi"]
    assert "luong" in ds["thu"]
    assert "thu_nhap_khac" in ds["thu"]


def test_them_xem_sua_xoa_va_phan_quyen_giao_dich() -> None:
    db_url, u1, u2 = _chuan_bi_db()

    id_gd = giao_dich.them_giao_dich(
        db_url=db_url,
        nguoi_dung_id=u1,
        loai="chi",
        so_tien=75_000,
        danh_muc="an_uong",
        mo_ta="  Bun bo Hue  ",
        ngay="2026-12-04",
    )

    chi_tiet = giao_dich.lay_chi_tiet_giao_dich(db_url, u1, id_gd)
    assert chi_tiet == {
        "id": id_gd,
        "loai": "chi",
        "so_tien": 75_000,
        "danh_muc": "an_uong",
        "mo_ta": "Bun bo Hue",
        "ngay": "2026-12-04",
    }

    with pytest.raises(LoiKhongCoQuyen):
        giao_dich.lay_chi_tiet_giao_dich(db_url, u2, id_gd)

    with pytest.raises(LookupError):
        giao_dich.lay_chi_tiet_giao_dich(db_url, u1, 9999)

    with pytest.raises(LoiKhongCoQuyen):
        giao_dich.sua_giao_dich(
            db_url, u2, id_gd, "chi", 80_000, "an_uong", "Sua trom", "2026-12-04"
        )

    giao_dich.sua_giao_dich(
        db_url, u1, id_gd, "thu", 500_000, "thuong", "Thuong du an", "2026-12-05"
    )
    sau_sua = giao_dich.lay_chi_tiet_giao_dich(db_url, u1, id_gd)
    assert sau_sua["loai"] == "thu"
    assert sau_sua["so_tien"] == 500_000
    assert sau_sua["danh_muc"] == "thuong"

    with pytest.raises(LoiKhongCoQuyen):
        giao_dich.xoa_giao_dich(db_url, u2, id_gd)

    giao_dich.xoa_giao_dich(db_url, u1, id_gd)
    with pytest.raises(LookupError):
        giao_dich.xoa_giao_dich(db_url, u1, id_gd)


def test_giao_dich_tinh_huong_bien_dau_vao() -> None:
    db_url, u1, _ = _chuan_bi_db()

    with pytest.raises(ValueError, match="Loai giao dich"):
        giao_dich.them_giao_dich(db_url, u1, "vay", 10_000, "an_uong", "", "2026-12-01")

    with pytest.raises(ValueError, match="lon hon 0"):
        giao_dich.them_giao_dich(db_url, u1, "chi", 0, "an_uong", "", "2026-12-01")

    with pytest.raises(ValueError, match="lon hon 0"):
        giao_dich.them_giao_dich(db_url, u1, "chi", -500, "an_uong", "", "2026-12-01")

    with pytest.raises(ValueError, match="nhom chi"):
        giao_dich.them_giao_dich(db_url, u1, "chi", 10_000, "luong", "", "2026-12-01")

    with pytest.raises(ValueError, match="nhom thu"):
        giao_dich.them_giao_dich(db_url, u1, "thu", 10_000, "an_uong", "", "2026-12-01")

    with pytest.raises(ValueError, match="Ngay khong hop le"):
        giao_dich.them_giao_dich(
            db_url, u1, "chi", 10_000, "an_uong", "", "2026-02-30"
        )

    with pytest.raises(ValueError, match="YYYY-MM-DD"):
        giao_dich.them_giao_dich(db_url, u1, "chi", 10_000, "an_uong", "", "2026-2-1")

    with pytest.raises(ValueError, match="ID giao dich"):
        giao_dich.lay_chi_tiet_giao_dich(db_url, u1, 0)


def test_loc_giao_dich_va_chong_dieu_kien() -> None:
    db_url, u1, _ = _chuan_bi_db()

    id1 = giao_dich.them_giao_dich(
        db_url, u1, "chi", 40_000, "an_uong", "Ca phe sang", "2026-11-30"
    )
    id2 = giao_dich.them_giao_dich(
        db_url, u1, "chi", 60_000, "an_uong", "Ca phe chieu", "2026-12-04"
    )
    id3 = giao_dich.them_giao_dich(
        db_url, u1, "thu", 8_000_000, "luong", "Luong thang 12", "2026-12-04"
    )

    ds_thang_12 = giao_dich.lay_danh_sach_giao_dich(db_url, u1, thang="2026-12")
    assert [gd["id"] for gd in ds_thang_12] == [id3, id2]

    ds_ngay = giao_dich.lay_danh_sach_giao_dich(
        db_url, u1, ngay="2026-12-04", loai="chi", tu_khoa="CA PHE"
    )
    assert [gd["id"] for gd in ds_ngay] == [id2]

    ds_danh_muc = giao_dich.lay_danh_sach_giao_dich(db_url, u1, danh_muc="an_uong")
    assert [gd["id"] for gd in ds_danh_muc] == [id2, id1]

    with pytest.raises(ValueError, match="dong thoi"):
        giao_dich.lay_danh_sach_giao_dich(
            db_url, u1, thang="2026-12", ngay="2026-12-04"
        )

    with pytest.raises(ValueError, match="Thang khong hop le"):
        giao_dich.lay_danh_sach_giao_dich(db_url, u1, thang="2026-13")

    with pytest.raises(ValueError, match="Tu khoa"):
        giao_dich.lay_danh_sach_giao_dich(db_url, u1, tu_khoa="   ")
