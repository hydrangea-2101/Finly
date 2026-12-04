from fastapi import APIRouter, HTTPException

from app.schemas.tai_khoan import (
    KetQuaDangNhap,
    ThongTinTaiKhoan,
    YeuCauDangKy,
    YeuCauDangNhap,
)
from app.services import tai_khoan
from app.services.loi import LoiTrungDuLieu, LoiXacThuc


def tao_router(db_url: str, secret_key: str) -> APIRouter:
    router = APIRouter(prefix="/api/v1", tags=["Tai khoan"])

    @router.post("/dang-ky", status_code=201)
    def api_dang_ky(du_lieu: YeuCauDangKy) -> ThongTinTaiKhoan:
        try:
            return tai_khoan.dang_ky(
                db_url=db_url,
                email=du_lieu.email,
                ho_va_ten=du_lieu.ho_va_ten,
                mat_khau=du_lieu.mat_khau,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LoiTrungDuLieu as err:
            raise HTTPException(status_code=409, detail=str(err)) from None

    @router.post("/dang-nhap")
    def api_dang_nhap(du_lieu: YeuCauDangNhap) -> KetQuaDangNhap:
        try:
            return tai_khoan.dang_nhap(
                db_url=db_url,
                secret_key=secret_key,
                email=du_lieu.email,
                mat_khau=du_lieu.mat_khau,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LoiXacThuc as err:
            raise HTTPException(status_code=401, detail=str(err)) from None

    return router
