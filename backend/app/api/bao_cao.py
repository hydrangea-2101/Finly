from collections.abc import Callable

from fastapi import APIRouter, Depends, HTTPException

from app.schemas.bao_cao import BaoCaoTietKiem, TongQuanThang
from app.services import bao_cao


def tao_router(
    db_url: str,
    lay_nguoi_dung: Callable[[str | None], int],
) -> APIRouter:
    router = APIRouter(prefix="/api/v1", tags=["Bao cao"])

    @router.get("/tong-quan/{thang}")
    def api_tong_quan_thang(
        thang: str,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> TongQuanThang:
        try:
            return bao_cao.lay_tong_quan_thang(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                thang=thang,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None

    @router.get("/tiet-kiem")
    def api_tiet_kiem(
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> BaoCaoTietKiem:
        return bao_cao.lay_bao_cao_tiet_kiem(
            db_url=db_url,
            nguoi_dung_id=nguoi_dung_id,
        )

    return router
