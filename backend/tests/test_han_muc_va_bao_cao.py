import os

import pytest

from app.repositories import ket_noi
from app.services import bao_cao, giao_dich, han_muc, tai_khoan


def _chuan_bi_db() -> tuple[str, int, int]:
    db_url = os.environ.get("TEST_DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong TEST_DATABASE_URL.")
    ket_noi.khoi_tao_db(db_url)
    ket_noi.xoa_sach_du_lieu(db_url)
    u1 = tai_khoan.dang_ky(db_url, "an@example.com", "An", "123456")["id"]
    u2 = tai_khoan.dang_ky(db_url, "binh@example.com", "Binh", "123456")["id"]
    return db_url, u1, u2


def test_dat_cap_nhat_xoa_han_muc_va_tinh_huong_bien() -> None:
    db_url, u1, _ = _chuan_bi_db()

    kq1 = han_muc.dat_han_muc(db_url, u1, "2026-12", 5_000_000)
    assert kq1 == {"thang": "2026-12", "so_tien_han_muc": 5_000_000}

    kq2 = han_muc.dat_han_muc(db_url, u1, "2026-12", 6_500_000)
    assert kq2 == {"thang": "2026-12", "so_tien_han_muc": 6_500_000}

    han_muc.xoa_han_muc(db_url, u1, "2026-12")
    with pytest.raises(LookupError):
        han_muc.xoa_han_muc(db_url, u1, "2026-12")

    with pytest.raises(ValueError, match="YYYY-MM"):
        han_muc.dat_han_muc(db_url, u1, "2026-2", 1_000_000)

    with pytest.raises(ValueError, match="Thang khong hop le"):
        han_muc.dat_han_muc(db_url, u1, "2026-13", 1_000_000)

    with pytest.raises(ValueError, match="lon hon 0"):
        han_muc.dat_han_muc(db_url, u1, "2026-12", 0)

    with pytest.raises(ValueError, match="lon hon 0"):
        han_muc.dat_han_muc(db_url, u1, "2026-12", -100)

    with pytest.raises(ValueError, match="lon hon 0"):
        han_muc.dat_han_muc(db_url, u1, "2026-12", True)


def test_tong_quan_thang_chua_co_du_lieu_va_bang_han_muc() -> None:
    db_url, u1, _ = _chuan_bi_db()

    rong = bao_cao.lay_tong_quan_thang(db_url, u1, "2026-11")
    assert rong == {
        "thang": "2026-11",
        "tong_thu": 0,
        "tong_chi": 0,
        "chenh_lech": 0,
        "han_muc": None,
        "con_lai_trong_han_muc": None,
        "vuot_han_muc": False,
        "chi_theo_danh_muc": [],
        "thu_theo_danh_muc": [],
    }

    han_muc.dat_han_muc(db_url, u1, "2026-11", 2_000_000)
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 2_000_000, "nha_o", "Tien phong", "2026-11-05"
    )
    dung_moc = bao_cao.lay_tong_quan_thang(db_url, u1, "2026-11")
    assert dung_moc["han_muc"] == 2_000_000
    assert dung_moc["con_lai_trong_han_muc"] == 0
    assert dung_moc["vuot_han_muc"] is False


def test_tong_quan_thang_vuot_han_muc_va_tach_nguoi_dung() -> None:
    db_url, u1, u2 = _chuan_bi_db()

    han_muc.dat_han_muc(db_url, u1, "2026-12", 3_000_000)
    giao_dich.them_giao_dich(
        db_url, u1, "thu", 10_000_000, "luong", "Luong", "2026-12-01"
    )
    giao_dich.them_giao_dich(
        db_url, u1, "thu", 1_000_000, "thuong", "Thuong", "2026-12-10"
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 1_500_000, "an_uong", "An tuan 1", "2026-12-05"
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 1_000_000, "an_uong", "An tuan 2", "2026-12-15"
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 1_200_000, "nha_o", "Dien nuoc", "2026-12-20"
    )
    # Giao dich thang khac va nguoi khac khong duoc tinh vao thang 2026-12 cua u1
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 9_000_000, "mua_sam", "Thang 11", "2026-11-28"
    )
    giao_dich.them_giao_dich(
        db_url, u2, "chi", 9_000_000, "an_uong", "Cua Binh", "2026-12-10"
    )

    kq = bao_cao.lay_tong_quan_thang(db_url, u1, "2026-12")
    assert kq == {
        "thang": "2026-12",
        "tong_thu": 11_000_000,
        "tong_chi": 3_700_000,
        "chenh_lech": 7_300_000,
        "han_muc": 3_000_000,
        "con_lai_trong_han_muc": -700_000,
        "vuot_han_muc": True,
        "chi_theo_danh_muc": [
            {"danh_muc": "an_uong", "tong_tien": 2_500_000},
            {"danh_muc": "nha_o", "tong_tien": 1_200_000},
        ],
        "thu_theo_danh_muc": [
            {"danh_muc": "luong", "tong_tien": 10_000_000},
            {"danh_muc": "thuong", "tong_tien": 1_000_000},
        ],
    }

    # Kiem tra co lap han muc cho u2 (chua dat han muc va khi dat han muc rieng)
    kq_u2_chua_dat = bao_cao.lay_tong_quan_thang(db_url, u2, "2026-12")
    assert kq_u2_chua_dat["han_muc"] is None
    assert kq_u2_chua_dat["con_lai_trong_han_muc"] is None
    assert kq_u2_chua_dat["vuot_han_muc"] is False

    han_muc.dat_han_muc(db_url, u2, "2026-12", 10_000_000)
    kq_u2_co_hm = bao_cao.lay_tong_quan_thang(db_url, u2, "2026-12")
    assert kq_u2_co_hm["han_muc"] == 10_000_000
    assert kq_u2_co_hm["con_lai_trong_han_muc"] == 1_000_000
    assert kq_u2_co_hm["vuot_han_muc"] is False
    assert bao_cao.lay_tong_quan_thang(db_url, u1, "2026-12")["han_muc"] == 3_000_000


def test_tiet_kiem_cong_don_tru_hut_va_tu_dong_cap_nhat() -> None:
    db_url, u1, u2 = _chuan_bi_db()

    assert bao_cao.lay_bao_cao_tiet_kiem(db_url, u1) == {
        "tong_tiet_kiem": 0,
        "chi_tiet_theo_thang": [],
    }

    # Thang 10: dat han muc 5M, thu 10M, chi 6M (vuot han muc nhung van du +4M)
    han_muc.dat_han_muc(db_url, u1, "2026-10", 5_000_000)
    giao_dich.them_giao_dich(
        db_url, u1, "thu", 10_000_000, "luong", "", "2026-10-01"
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 6_000_000, "nha_o", "", "2026-10-10"
    )

    # Thang 11: thu 5M, chi 7M (hut -2M -> tru lui vao tong tiet kiem)
    giao_dich.them_giao_dich(
        db_url, u1, "thu", 5_000_000, "luong", "", "2026-11-01"
    )
    id_chi_t11 = giao_dich.them_giao_dich(
        db_url, u1, "chi", 7_000_000, "mua_sam", "", "2026-11-15"
    )

    # Nguoi khac khong anh huong
    giao_dich.them_giao_dich(
        db_url, u2, "thu", 99_000_000, "luong", "", "2026-10-01"
    )

    kq_1 = bao_cao.lay_bao_cao_tiet_kiem(db_url, u1)
    assert kq_1 == {
        "tong_tiet_kiem": 2_000_000,
        "chi_tiet_theo_thang": [
            {
                "thang": "2026-10",
                "tong_thu": 10_000_000,
                "tong_chi": 6_000_000,
                "chenh_lech": 4_000_000,
            },
            {
                "thang": "2026-11",
                "tong_thu": 5_000_000,
                "tong_chi": 7_000_000,
                "chenh_lech": -2_000_000,
            },
        ],
    }

    # Xoa khoan chi thang 11 -> tiet kiem tu dong cap nhat tu 2M len 9M
    giao_dich.xoa_giao_dich(db_url, u1, id_chi_t11)
    kq_2 = bao_cao.lay_bao_cao_tiet_kiem(db_url, u1)
    assert kq_2["tong_tiet_kiem"] == 9_000_000
