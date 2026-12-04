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
