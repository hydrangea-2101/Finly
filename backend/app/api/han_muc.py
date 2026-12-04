from collections.abc import Callable

from fastapi import APIRouter, Depends, HTTPException

from app.schemas.bao_cao import HanMucThang, KetQuaXoaHanMuc, YeuCauHanMuc
from app.services import han_muc


def tao_router(
    db_url: str,
    lay_nguoi_dung: Callable[[str | None], int],
) -> APIRouter:
    router = APIRouter(prefix="/api/v1", tags=["Han muc"])

    @router.put("/han-muc/{thang}")
    def api_dat_han_muc(
        thang: str,
        du_lieu: YeuCauHanMuc,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> HanMucThang:
        try:
            return han_muc.dat_han_muc(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                thang=thang,
                so_tien_han_muc=du_lieu.so_tien_han_muc,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None

    @router.delete("/han-muc/{thang}")
    def api_xoa_han_muc(
        thang: str,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> KetQuaXoaHanMuc:
        try:
            han_muc.xoa_han_muc(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                thang=thang,
            )
            return {"thang": thang, "thong_bao": "Da xoa han muc thang."}
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LookupError as err:
            raise HTTPException(status_code=404, detail=str(err)) from None

    return router
