import psycopg

from app.repositories import ket_noi, nguoi_dung
from app.schemas.tai_khoan import KetQuaDangNhap, ThongTinTaiKhoan
from app.security import bao_mat
from app.services.loi import LoiTrungDuLieu, LoiXacThuc

DO_DAI_MAT_KHAU_TOI_THIEU = 6


def khoi_tao_he_thong(db_url: str) -> None:
    ket_noi.khoi_tao_db(db_url)


def chuan_hoa_email(email: str) -> str:
    email_chuan = email.strip().lower()
    if not email_chuan or " " in email_chuan:
        raise ValueError("Email khong hop le.")
    cac_phan = email_chuan.split("@")
    if len(cac_phan) != 2:
        raise ValueError("Email khong hop le.")
    ten_hop_thu, ten_mien = cac_phan
    if not ten_hop_thu or not ten_mien:
        raise ValueError("Email khong hop le.")
    if "." not in ten_mien or ten_mien.startswith(".") or ten_mien.endswith("."):
        raise ValueError("Email khong hop le.")
    if ".." in ten_mien:
        raise ValueError("Email khong hop le.")
    return email_chuan


def dang_ky(
    db_url: str,
    email: str,
    ho_va_ten: str,
    mat_khau: str,
) -> ThongTinTaiKhoan:
    email_chuan = chuan_hoa_email(email)
    ten_chuan = ho_va_ten.strip()
    if not ten_chuan:
        raise ValueError("Ho va ten khong duoc de trong.")
    if len(mat_khau) < DO_DAI_MAT_KHAU_TOI_THIEU:
        raise ValueError("Mat khau phai co it nhat 6 ky tu.")

    mat_khau_bam = bao_mat.bam_mat_khau(mat_khau)
    try:
        id_moi = nguoi_dung.tao_nguoi_dung(
            db_url=db_url,
            email=email_chuan,
            ho_va_ten=ten_chuan,
            mat_khau_bam=mat_khau_bam,
        )
    except psycopg.errors.UniqueViolation:
        raise LoiTrungDuLieu("Email da duoc dang ky.") from None

    return {
        "id": id_moi,
        "email": email_chuan,
        "ho_va_ten": ten_chuan,
    }


def dang_nhap(
    db_url: str,
    secret_key: str,
    email: str,
    mat_khau: str,
) -> KetQuaDangNhap:
    email_chuan = email.strip().lower()
    if not email_chuan or not mat_khau:
        raise ValueError("Email va mat khau khong duoc de trong.")

    tai_khoan = nguoi_dung.tim_theo_email(db_url, email_chuan)
    if tai_khoan is None:
        raise LoiXacThuc("Email hoac mat khau khong dung.")

    if not bao_mat.kiem_tra_mat_khau(mat_khau, tai_khoan["mat_khau_bam"]):
        raise LoiXacThuc("Email hoac mat khau khong dung.")

    token = bao_mat.tao_token(tai_khoan["id"], secret_key)
    return {
        "id": tai_khoan["id"],
        "email": tai_khoan["email"],
        "ho_va_ten": tai_khoan["ho_va_ten"],
        "token": token,
    }


def xac_thuc_header(authorization: str | None, secret_key: str) -> int:
    token = bao_mat.tach_bearer_token(authorization)
    if token is None:
        raise LoiXacThuc("Thieu hoac sai dinh dang Authorization header.")
    id_nguoi_dung = bao_mat.xac_thuc_token(token, secret_key)
    if id_nguoi_dung is None:
        raise LoiXacThuc("Token khong hop le hoac da het han.")
    return id_nguoi_dung
