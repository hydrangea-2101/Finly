from typing import TypedDict

from pydantic import BaseModel


class YeuCauHanMuc(BaseModel):
    so_tien_han_muc: int


class HanMucThang(TypedDict):
    thang: str
    so_tien_han_muc: int


class KetQuaXoaHanMuc(TypedDict):
    thang: str
    thong_bao: str


class ThongKeDanhMuc(TypedDict):
    danh_muc: str
    tong_tien: int


class TongQuanThang(TypedDict):
    thang: str
    tong_thu: int
    tong_chi: int
    chenh_lech: int
    han_muc: int | None
    con_lai_trong_han_muc: int | None
    vuot_han_muc: bool
    chi_theo_danh_muc: list[ThongKeDanhMuc]
    thu_theo_danh_muc: list[ThongKeDanhMuc]


class TietKiemTheoThang(TypedDict):
    thang: str
    tong_thu: int
    tong_chi: int
    chenh_lech: int


class BaoCaoTietKiem(TypedDict):
    tong_tiet_kiem: int
    chi_tiet_theo_thang: list[TietKiemTheoThang]


class TongHopDanhMucLoai(TypedDict):
    loai: str
    danh_muc: str
    tong_tien: int


class TongHopLoaiThang(TypedDict):
    thang: str
    loai: str
    tong_tien: int
