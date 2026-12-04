import os

import pytest

from app.repositories import ket_noi
from app.services import tai_khoan
from app.services.loi import LoiTrungDuLieu, LoiXacThuc


def _chuan_bi_db() -> str:
    db_url = os.environ.get("TEST_DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong TEST_DATABASE_URL.")
    ket_noi.khoi_tao_db(db_url)
    ket_noi.xoa_sach_du_lieu(db_url)
    return db_url


def test_dang_ky_va_dang_nhap_thanh_cong() -> None:
    db_url = _chuan_bi_db()
    secret = "khoa-test-tai-khoan"

    ket_qua_dk = tai_khoan.dang_ky(
        db_url=db_url,
        email="  An.Nguyen@Example.COM ",
        ho_va_ten="  Nguyen Van An  ",
        mat_khau="matkhau123",
    )
    assert ket_qua_dk == {
        "id": 1,
        "email": "an.nguyen@example.com",
        "ho_va_ten": "Nguyen Van An",
    }

    ket_qua_dn = tai_khoan.dang_nhap(
        db_url=db_url,
        secret_key=secret,
        email="AN.NGUYEN@example.com",
        mat_khau="matkhau123",
    )
    assert ket_qua_dn["id"] == 1
    assert ket_qua_dn["email"] == "an.nguyen@example.com"
    assert ket_qua_dn["ho_va_ten"] == "Nguyen Van An"
    assert (
        tai_khoan.xac_thuc_header(f"Bearer {ket_qua_dn['token']}", secret) == 1
    )


def test_dang_ky_du_lieu_khong_hop_le_va_trung_email() -> None:
    db_url = _chuan_bi_db()

    for email_sai in ("", "khong-co-a-cong", "a@b", "a@.com", "a@b..com", "a b@c.com"):
        with pytest.raises(ValueError, match="Email khong hop le"):
            tai_khoan.dang_ky(db_url, email_sai, "An", "123456")

    with pytest.raises(ValueError, match="Ho va ten"):
        tai_khoan.dang_ky(db_url, "an@example.com", "   ", "123456")

    with pytest.raises(ValueError, match="it nhat 6 ky tu"):
        tai_khoan.dang_ky(db_url, "an@example.com", "An", "12345")

    tai_khoan.dang_ky(db_url, "an@example.com", "An", "123456")
    with pytest.raises(LoiTrungDuLieu):
        tai_khoan.dang_ky(db_url, "AN@example.com", "Nguoi Khac", "abcdef")


def test_dang_nhap_sai_an_thong_tin_va_xac_thuc_header_loi() -> None:
    db_url = _chuan_bi_db()
    secret = "khoa-test-tai-khoan"
    tai_khoan.dang_ky(db_url, "an@example.com", "An", "123456")

    with pytest.raises(ValueError, match="khong duoc de trong"):
        tai_khoan.dang_nhap(db_url, secret, "   ", "123456")

    with pytest.raises(ValueError, match="khong duoc de trong"):
        tai_khoan.dang_nhap(db_url, secret, "an@example.com", "")

    with pytest.raises(LoiXacThuc) as err_email:
        tai_khoan.dang_nhap(db_url, secret, "sai@example.com", "123456")

    with pytest.raises(LoiXacThuc) as err_mk:
        tai_khoan.dang_nhap(db_url, secret, "an@example.com", "saimatkhau")

    assert str(err_email.value) == str(err_mk.value)

    with pytest.raises(LoiXacThuc):
        tai_khoan.xac_thuc_header(None, secret)

    with pytest.raises(LoiXacThuc):
        tai_khoan.xac_thuc_header("Bearer token-gia.chu-ky-gia", secret)
