import psycopg

from app.schemas.bao_cao import HanMucThang


def dat_han_muc(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
    so_tien_han_muc: int,
) -> HanMucThang:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO han_muc_thang (nguoi_dung_id, thang, so_tien_han_muc)
            VALUES (%s, %s, %s)
            ON CONFLICT (nguoi_dung_id, thang)
            DO UPDATE SET so_tien_han_muc = EXCLUDED.so_tien_han_muc
            RETURNING thang, so_tien_han_muc
            """,
            (nguoi_dung_id, thang, so_tien_han_muc),
        )
        dong = cur.fetchone()
        if dong is None:
            raise RuntimeError("Khong lay duoc han muc sau khi luu.")
        return {
            "thang": str(dong[0]),
            "so_tien_han_muc": int(dong[1]),
        }


def lay_han_muc(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
) -> HanMucThang | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT thang, so_tien_han_muc
            FROM han_muc_thang
            WHERE nguoi_dung_id = %s AND thang = %s
            """,
            (nguoi_dung_id, thang),
        )
        dong = cur.fetchone()
        if dong is None:
            return None
        return {
            "thang": str(dong[0]),
            "so_tien_han_muc": int(dong[1]),
        }


def xoa_han_muc(
    db_url: str,
    nguoi_dung_id: int,
    thang: str,
) -> bool:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            DELETE FROM han_muc_thang
            WHERE nguoi_dung_id = %s AND thang = %s
            """,
            (nguoi_dung_id, thang),
        )
        return cur.rowcount > 0
