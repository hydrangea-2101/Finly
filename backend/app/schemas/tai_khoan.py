from typing import TypedDict

from pydantic import BaseModel


class YeuCauDangKy(BaseModel):
    email: str
    ho_va_ten: str
    mat_khau: str


class YeuCauDangNhap(BaseModel):
    email: str
    mat_khau: str


class ThongTinTaiKhoan(TypedDict):
    id: int
    email: str
    ho_va_ten: str


class KetQuaDangNhap(TypedDict):
    id: int
    email: str
    ho_va_ten: str
    token: str


class TaiKhoanLuuTru(TypedDict):
    id: int
    email: str
    ho_va_ten: str
    mat_khau_bam: str
