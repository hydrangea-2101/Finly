import psycopg


def khoi_tao_db(db_url: str) -> None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS nguoi_dung (
                id SERIAL PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                ho_va_ten TEXT NOT NULL,
                mat_khau_bam TEXT NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS giao_dich (
                id SERIAL PRIMARY KEY,
                nguoi_dung_id INTEGER NOT NULL REFERENCES nguoi_dung(id),
                loai TEXT NOT NULL,
                so_tien BIGINT NOT NULL,
                danh_muc TEXT NOT NULL,
                mo_ta TEXT NOT NULL DEFAULT '',
                ngay DATE NOT NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS han_muc_thang (
                id SERIAL PRIMARY KEY,
                nguoi_dung_id INTEGER NOT NULL REFERENCES nguoi_dung(id),
                thang TEXT NOT NULL,
                so_tien_han_muc BIGINT NOT NULL,
                UNIQUE (nguoi_dung_id, thang)
            )
            """
        )


def xoa_sach_du_lieu(db_url: str) -> None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            "TRUNCATE TABLE giao_dich, han_muc_thang, nguoi_dung RESTART IDENTITY"
        )
