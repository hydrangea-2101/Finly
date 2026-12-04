import psycopg

from app.schemas.tai_khoan import TaiKhoanLuuTru


def tao_nguoi_dung(db_url: str, ten_dang_nhap: str, mat_khau_bam: str) -> int:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO nguoi_dung (ten_dang_nhap, mat_khau_bam)
            VALUES (%s, %s)
            RETURNING id
            """,
            (ten_dang_nhap, mat_khau_bam),
        )
        dong = cur.fetchone()
        if dong is None:
            raise RuntimeError("Khong lay duoc id nguoi dung sau khi them.")
        return int(dong[0])


def tim_theo_ten(db_url: str, ten_dang_nhap: str) -> TaiKhoanLuuTru | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT id, ten_dang_nhap, mat_khau_bam
            FROM nguoi_dung
            WHERE ten_dang_nhap = %s
            """,
            (ten_dang_nhap,),
        )
        dong = cur.fetchone()
        if dong is None:
            return None
        return {
            "id": int(dong[0]),
            "ten_dang_nhap": str(dong[1]),
            "mat_khau_bam": str(dong[2]),
        }


def tim_theo_id(db_url: str, id_nguoi_dung: int) -> TaiKhoanLuuTru | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT id, ten_dang_nhap, mat_khau_bam
            FROM nguoi_dung
            WHERE id = %s
            """,
            (id_nguoi_dung,),
        )
        dong = cur.fetchone()
        if dong is None:
            return None
        return {
            "id": int(dong[0]),
            "ten_dang_nhap": str(dong[1]),
            "mat_khau_bam": str(dong[2]),
        }
