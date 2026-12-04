import psycopg

from app.schemas.tai_khoan import TaiKhoanLuuTru


def tao_nguoi_dung(
    db_url: str,
    email: str,
    ho_va_ten: str,
    mat_khau_bam: str,
) -> int:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO nguoi_dung (email, ho_va_ten, mat_khau_bam)
            VALUES (%s, %s, %s)
            RETURNING id
            """,
            (email, ho_va_ten, mat_khau_bam),
        )
        dong = cur.fetchone()
        if dong is None:
            raise RuntimeError("Khong lay duoc id nguoi dung sau khi them.")
        return int(dong[0])


def tim_theo_email(db_url: str, email: str) -> TaiKhoanLuuTru | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT id, email, ho_va_ten, mat_khau_bam
            FROM nguoi_dung
            WHERE email = %s
            """,
            (email,),
        )
        dong = cur.fetchone()
        if dong is None:
            return None
        return {
            "id": int(dong[0]),
            "email": str(dong[1]),
            "ho_va_ten": str(dong[2]),
            "mat_khau_bam": str(dong[3]),
        }


def tim_theo_id(db_url: str, id_nguoi_dung: int) -> TaiKhoanLuuTru | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT id, email, ho_va_ten, mat_khau_bam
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
            "email": str(dong[1]),
            "ho_va_ten": str(dong[2]),
            "mat_khau_bam": str(dong[3]),
        }
