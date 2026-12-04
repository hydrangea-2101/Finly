import os
from datetime import date

import psycopg
import pytest

from app.repositories import giao_dich, han_muc, ket_noi, nguoi_dung


def _lay_test_db_url() -> str:
    db_url = os.environ.get("TEST_DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong TEST_DATABASE_URL.")
    return db_url


def _chuan_bi_db() -> str:
    db_url = _lay_test_db_url()
    ket_noi.khoi_tao_db(db_url)
    ket_noi.xoa_sach_du_lieu(db_url)
    return db_url


def test_nguoi_dung_tao_tim_trung_email_va_trung_ho_ten() -> None:
    db_url = _chuan_bi_db()

    id_u1 = nguoi_dung.tao_nguoi_dung(
        db_url, "an@example.com", "Nguyen Van An", "salt:hash1"
    )
    assert id_u1 == 1

    id_u2 = nguoi_dung.tao_nguoi_dung(
        db_url, "an2@example.com", "Nguyen Van An", "salt:hash2"
    )
    assert id_u2 == 2

    tim_email = nguoi_dung.tim_theo_email(db_url, "an@example.com")
    assert tim_email == {
        "id": 1,
        "email": "an@example.com",
        "ho_va_ten": "Nguyen Van An",
        "mat_khau_bam": "salt:hash1",
    }

    tim_id = nguoi_dung.tim_theo_id(db_url, 1)
    assert tim_id == tim_email
    assert nguoi_dung.tim_theo_email(db_url, "khong_ton_tai@example.com") is None

    with pytest.raises(psycopg.errors.UniqueViolation):
        nguoi_dung.tao_nguoi_dung(
            db_url, "an@example.com", "Nguoi Khac", "salt:hash3"
        )


def test_giao_dich_crud_va_loc() -> None:
    db_url = _chuan_bi_db()
    u1 = nguoi_dung.tao_nguoi_dung(db_url, "an@example.com", "An", "h1")
    u2 = nguoi_dung.tao_nguoi_dung(db_url, "binh@example.com", "Binh", "h2")

    id1 = giao_dich.them_giao_dich(
        db_url, u1, "chi", 50_000, "an_uong", "An trua com tam", date(2026, 12, 1)
    )
    id2 = giao_dich.them_giao_dich(
        db_url, u1, "thu", 10_000_000, "luong", "Luong thang 12", date(2026, 12, 5)
    )
    giao_dich.them_giao_dich(
        db_url, u2, "chi", 99_000, "an_uong", "Com cua Binh", date(2026, 12, 5)
    )

    chi_tiet = giao_dich.lay_theo_id(db_url, id1)
    assert chi_tiet == {
        "id": id1,
        "nguoi_dung_id": u1,
        "loai": "chi",
        "so_tien": 50_000,
        "danh_muc": "an_uong",
        "mo_ta": "An trua com tam",
        "ngay": "2026-12-01",
    }

    ds_u1 = giao_dich.lay_danh_sach(db_url, u1)
    assert [item["id"] for item in ds_u1] == [id2, id1]

    ds_loc = giao_dich.lay_danh_sach(
        db_url,
        u1,
        tu_ngay=date(2026, 12, 1),
        den_ngay_truoc=date(2027, 1, 1),
        loai="chi",
        danh_muc="an_uong",
        tu_khoa="COM TAM",
    )
    assert [item["id"] for item in ds_loc] == [id1]

    assert (
        giao_dich.cap_nhat_giao_dich(
            db_url, id1, u2, "chi", 60_000, "an_uong", "Sua trom", date(2026, 12, 2)
        )
        is False
    )
    assert (
        giao_dich.cap_nhat_giao_dich(
            db_url, id1, u1, "chi", 65_000, "di_chuyen", "Do xang", date(2026, 12, 2)
        )
        is True
    )
    sau_sua = giao_dich.lay_theo_id(db_url, id1)
    assert sau_sua is not None
    assert sau_sua["so_tien"] == 65_000
    assert sau_sua["danh_muc"] == "di_chuyen"
    assert sau_sua["ngay"] == "2026-12-02"

    assert giao_dich.xoa_giao_dich(db_url, id1, u2) is False
    assert giao_dich.xoa_giao_dich(db_url, id1, u1) is True
    assert giao_dich.lay_theo_id(db_url, id1) is None


def test_giao_dich_tong_hop_danh_muc_va_thang() -> None:
    db_url = _chuan_bi_db()
    u1 = nguoi_dung.tao_nguoi_dung(db_url, "an@example.com", "An", "h1")

    giao_dich.them_giao_dich(
        db_url, u1, "chi", 100_000, "an_uong", "", date(2026, 11, 10)
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 200_000, "an_uong", "", date(2026, 11, 20)
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 500_000, "nha_o", "", date(2026, 11, 25)
    )
    giao_dich.them_giao_dich(
        db_url, u1, "thu", 10_000_000, "luong", "", date(2026, 11, 1)
    )
    giao_dich.them_giao_dich(
        db_url, u1, "chi", 3_000_000_000, "chi_khac", "", date(2026, 12, 2)
    )

    thang_11 = giao_dich.tong_hop_theo_danh_muc_trong_khoang(
        db_url, u1, date(2026, 11, 1), date(2026, 12, 1)
    )
    assert thang_11 == [
        {"loai": "thu", "danh_muc": "luong", "tong_tien": 10_000_000},
        {"loai": "chi", "danh_muc": "nha_o", "tong_tien": 500_000},
        {"loai": "chi", "danh_muc": "an_uong", "tong_tien": 300_000},
    ]

    theo_thang = giao_dich.tong_hop_theo_thang(db_url, u1)
    assert theo_thang == [
        {"thang": "2026-11", "loai": "chi", "tong_tien": 800_000},
        {"thang": "2026-11", "loai": "thu", "tong_tien": 10_000_000},
        {"thang": "2026-12", "loai": "chi", "tong_tien": 3_000_000_000},
    ]


def test_han_muc_thang_them_ghi_de_va_xoa() -> None:
    db_url = _chuan_bi_db()
    u1 = nguoi_dung.tao_nguoi_dung(db_url, "an@example.com", "An", "h1")
    u2 = nguoi_dung.tao_nguoi_dung(db_url, "binh@example.com", "Binh", "h2")

    assert han_muc.lay_han_muc(db_url, u1, "2026-12") is None

    ket_qua_1 = han_muc.dat_han_muc(db_url, u1, "2026-12", 5_000_000)
    assert ket_qua_1 == {"thang": "2026-12", "so_tien_han_muc": 5_000_000}

    ket_qua_2 = han_muc.dat_han_muc(db_url, u1, "2026-12", 7_500_000)
    assert ket_qua_2 == {"thang": "2026-12", "so_tien_han_muc": 7_500_000}
    assert han_muc.lay_han_muc(db_url, u1, "2026-12") == ket_qua_2

    han_muc.dat_han_muc(db_url, u2, "2026-12", 3_000_000)
    assert han_muc.lay_han_muc(db_url, u2, "2026-12") == {
        "thang": "2026-12",
        "so_tien_han_muc": 3_000_000,
    }

    assert han_muc.xoa_han_muc(db_url, u1, "2026-12") is True
    assert han_muc.xoa_han_muc(db_url, u1, "2026-12") is False
    assert han_muc.lay_han_muc(db_url, u2, "2026-12") is not None
