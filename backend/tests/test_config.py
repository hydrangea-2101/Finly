import os

import pytest

from app import config


def test_lay_db_url_thanh_cong() -> None:
    cu = os.environ.get("DATABASE_URL")
    try:
        os.environ["DATABASE_URL"] = "  postgresql://u:p@localhost:5433/db  "
        assert config.lay_db_url() == "postgresql://u:p@localhost:5433/db"
    finally:
        if cu is None:
            os.environ.pop("DATABASE_URL", None)
        else:
            os.environ["DATABASE_URL"] = cu


def test_lay_db_url_thieu_hoac_rong() -> None:
    cu = os.environ.get("DATABASE_URL")
    try:
        os.environ.pop("DATABASE_URL", None)
        with pytest.raises(RuntimeError):
            config.lay_db_url()

        os.environ["DATABASE_URL"] = "   "
        with pytest.raises(RuntimeError):
            config.lay_db_url()
    finally:
        if cu is None:
            os.environ.pop("DATABASE_URL", None)
        else:
            os.environ["DATABASE_URL"] = cu


def test_lay_secret_key_thanh_cong_va_thieu() -> None:
    cu = os.environ.get("SECRET_KEY")
    try:
        os.environ["SECRET_KEY"] = "  khoa-bi-mat-test  "
        assert config.lay_secret_key() == "khoa-bi-mat-test"

        os.environ.pop("SECRET_KEY", None)
        with pytest.raises(RuntimeError):
            config.lay_secret_key()

        os.environ["SECRET_KEY"] = "   "
        with pytest.raises(RuntimeError):
            config.lay_secret_key()
    finally:
        if cu is None:
            os.environ.pop("SECRET_KEY", None)
        else:
            os.environ["SECRET_KEY"] = cu


def test_lay_cors_origins_mac_dinh_va_tuy_chinh() -> None:
    cu = os.environ.get("CORS_ORIGINS")
    try:
        os.environ.pop("CORS_ORIGINS", None)
        assert config.lay_cors_origins() == ["http://localhost:5173"]

        os.environ["CORS_ORIGINS"] = " http://localhost:5173 , http://127.0.0.1:5173 "
        assert config.lay_cors_origins() == [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    finally:
        if cu is None:
            os.environ.pop("CORS_ORIGINS", None)
        else:
            os.environ["CORS_ORIGINS"] = cu
