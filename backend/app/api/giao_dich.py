from collections.abc import Callable

from fastapi import APIRouter, Depends, HTTPException

from app.schemas.giao_dich import (
    GiaoDich,
    KetQuaTaoGiaoDich,
    KetQuaThongBaoGiaoDich,
    YeuCauGiaoDich,
)
from app.services import giao_dich
from app.services.loi import LoiKhongCoQuyen


def tao_router(
    db_url: str,
    lay_nguoi_dung: Callable[[str | None], int],
) -> APIRouter:
    router = APIRouter(prefix="/api/v1", tags=["Giao dich"])

    @router.post("/giao-dich", status_code=201)
    def api_them_giao_dich(
        du_lieu: YeuCauGiaoDich,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> KetQuaTaoGiaoDich:
        try:
            id_moi = giao_dich.them_giao_dich(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                loai=du_lieu.loai,
                so_tien=du_lieu.so_tien,
                danh_muc=du_lieu.danh_muc,
                mo_ta=du_lieu.mo_ta,
                ngay=du_lieu.ngay,
            )
            return {"id": id_moi}
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None

    @router.get("/giao-dich")
    def api_lay_danh_sach_giao_dich(
        thang: str | None = None,
        ngay: str | None = None,
        loai: str | None = None,
        danh_muc: str | None = None,
        tu_khoa: str | None = None,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> list[GiaoDich]:
        try:
            return giao_dich.lay_danh_sach_giao_dich(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                thang=thang,
                ngay=ngay,
                loai=loai,
                danh_muc=danh_muc,
                tu_khoa=tu_khoa,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None

    @router.get("/giao-dich/{id_giao_dich}")
    def api_lay_chi_tiet_giao_dich(
        id_giao_dich: int,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> GiaoDich:
        try:
            return giao_dich.lay_chi_tiet_giao_dich(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                id_giao_dich=id_giao_dich,
            )
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LookupError as err:
            raise HTTPException(status_code=404, detail=str(err)) from None
        except LoiKhongCoQuyen as err:
            raise HTTPException(status_code=403, detail=str(err)) from None

    @router.put("/giao-dich/{id_giao_dich}")
    def api_sua_giao_dich(
        id_giao_dich: int,
        du_lieu: YeuCauGiaoDich,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> KetQuaThongBaoGiaoDich:
        try:
            giao_dich.sua_giao_dich(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                id_giao_dich=id_giao_dich,
                loai=du_lieu.loai,
                so_tien=du_lieu.so_tien,
                danh_muc=du_lieu.danh_muc,
                mo_ta=du_lieu.mo_ta,
                ngay=du_lieu.ngay,
            )
            return {"id": id_giao_dich, "thong_bao": "Da cap nhat giao dich."}
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LookupError as err:
            raise HTTPException(status_code=404, detail=str(err)) from None
        except LoiKhongCoQuyen as err:
            raise HTTPException(status_code=403, detail=str(err)) from None

    @router.delete("/giao-dich/{id_giao_dich}")
    def api_xoa_giao_dich(
        id_giao_dich: int,
        nguoi_dung_id: int = Depends(lay_nguoi_dung),
    ) -> KetQuaThongBaoGiaoDich:
        try:
            giao_dich.xoa_giao_dich(
                db_url=db_url,
                nguoi_dung_id=nguoi_dung_id,
                id_giao_dich=id_giao_dich,
            )
            return {"id": id_giao_dich, "thong_bao": "Da xoa giao dich."}
        except ValueError as err:
            raise HTTPException(status_code=400, detail=str(err)) from None
        except LookupError as err:
            raise HTTPException(status_code=404, detail=str(err)) from None
        except LoiKhongCoQuyen as err:
            raise HTTPException(status_code=403, detail=str(err)) from None

    return router
