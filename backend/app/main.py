from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import config
from app.api import bao_cao, danh_muc, giao_dich, han_muc, tai_khoan, xac_thuc
from app.services import tai_khoan as svc_tai_khoan


def tao_ung_dung(
    db_url: str | None = None,
    secret_key: str | None = None,
    khoi_tao_du_lieu: bool = True,
    cors_origins: list[str] | None = None,
) -> FastAPI:
    ket_noi = db_url
    if ket_noi is None:
        ket_noi = config.lay_db_url()

    khoa_bi_mat = secret_key
    if khoa_bi_mat is None:
        khoa_bi_mat = config.lay_secret_key()

    danh_sach_origin = cors_origins
    if danh_sach_origin is None:
        danh_sach_origin = config.lay_cors_origins()

    if khoi_tao_du_lieu:
        svc_tai_khoan.khoi_tao_he_thong(ket_noi)

    ung_dung = FastAPI(title="Finly API", version="1.0.0")
    ung_dung.add_middleware(
        CORSMiddleware,
        allow_origins=danh_sach_origin,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @ung_dung.exception_handler(Exception)
    def xu_ly_loi_he_thong(_request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content={"detail": "Loi he thong, vui long thu lai sau."},
        )

    @ung_dung.get("/health", tags=["He thong"])
    def api_health() -> dict[str, str]:
        return {"status": "ok"}

    lay_nguoi_dung = xac_thuc.tao_phu_thuoc_xac_thuc(khoa_bi_mat)
    ung_dung.include_router(tai_khoan.tao_router(ket_noi, khoa_bi_mat))
    ung_dung.include_router(danh_muc.tao_router())
    ung_dung.include_router(giao_dich.tao_router(ket_noi, lay_nguoi_dung))
    ung_dung.include_router(han_muc.tao_router(ket_noi, lay_nguoi_dung))
    ung_dung.include_router(bao_cao.tao_router(ket_noi, lay_nguoi_dung))

    return ung_dung
