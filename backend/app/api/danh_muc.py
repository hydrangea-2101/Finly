from fastapi import APIRouter

from app.schemas.giao_dich import DanhMucHeThong
from app.services import danh_muc


def tao_router() -> APIRouter:
    router = APIRouter(prefix="/api/v1", tags=["Danh muc"])

    @router.get("/danh-muc")
    def api_lay_danh_muc() -> DanhMucHeThong:
        return danh_muc.lay_danh_muc()

    return router
