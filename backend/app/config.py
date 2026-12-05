import os


def lay_db_url() -> str:
    db_url = os.environ.get("DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong DATABASE_URL.")
    return db_url


def lay_secret_key() -> str:
    secret_key = os.environ.get("SECRET_KEY", "").strip()
    if not secret_key:
        raise RuntimeError("Chua cau hinh bien moi truong SECRET_KEY.")
    return secret_key


def lay_cors_origins() -> list[str]:
    gia_tri = os.environ.get("CORS_ORIGINS", "").strip()
    if not gia_tri:
        return ["http://localhost:5173"]
    ket_qua: list[str] = []
    for muc in gia_tri.split(","):
        dia_chi = muc.strip()
        if dia_chi:
            ket_qua.append(dia_chi)
    if not ket_qua:
        return ["http://localhost:5173"]
    return ket_qua
