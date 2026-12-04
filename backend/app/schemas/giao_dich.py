from typing import TypedDict

from pydantic import BaseModel


class YeuCauGiaoDich(BaseModel):
    loai: str
    so_tien: int
    danh_muc: str
    mo_ta: str = ""
    ngay: str


class GiaoDich(TypedDict):
    id: int
    loai: str
    so_tien: int
    danh_muc: str
    mo_ta: str
    ngay: str


class GiaoDichLuuTru(TypedDict):
    id: int
    nguoi_dung_id: int
    loai: str
    so_tien: int
    danh_muc: str
    mo_ta: str
    ngay: str


class DanhMucHeThong(TypedDict):
    chi: list[str]
    thu: list[str]


class KetQuaTaoGiaoDich(TypedDict):
    id: int


class KetQuaThongBaoGiaoDich(TypedDict):
    id: int
    thong_bao: str
