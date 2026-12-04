from collections.abc import Callable

from fastapi import Header, HTTPException

from app.services import tai_khoan
from app.services.loi import LoiXacThuc


def tao_phu_thuoc_xac_thuc(secret_key: str) -> Callable[[str | None], int]:
    def lay_nguoi_dung_hien_tai(
        authorization: str | None = Header(default=None),
    ) -> int:
        try:
            return tai_khoan.xac_thuc_header(authorization, secret_key)
        except LoiXacThuc as err:
            raise HTTPException(status_code=401, detail=str(err)) from None

    return lay_nguoi_dung_hien_tai
