from typing import TypedDict

from pydantic import BaseModel


class YeuCauTaiKhoan(BaseModel):
    ten_dang_nhap: str
    mat_khau: str


class ThongTinTaiKhoan(TypedDict):
    id: int
    ten_dang_nhap: str


class KetQuaDangNhap(TypedDict):
    id: int
    ten_dang_nhap: str
    token: str


class TaiKhoanLuuTru(TypedDict):
    id: int
    ten_dang_nhap: str
    mat_khau_bam: str
