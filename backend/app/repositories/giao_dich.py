from datetime import date

import psycopg

from app.schemas.bao_cao import TongHopDanhMucLoai, TongHopLoaiThang
from app.schemas.giao_dich import GiaoDichLuuTru


def _chuyen_dong_giao_dich(
    dong: tuple[int, int, str, int, str, str, date],
) -> GiaoDichLuuTru:
    return {
        "id": dong[0],
        "nguoi_dung_id": dong[1],
        "loai": dong[2],
        "so_tien": dong[3],
        "danh_muc": dong[4],
        "mo_ta": dong[5],
        "ngay": dong[6].isoformat(),
    }


def them_giao_dich(
    db_url: str,
    nguoi_dung_id: int,
    loai: str,
    so_tien: int,
    danh_muc: str,
    mo_ta: str,
    ngay: date,
) -> int:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO giao_dich
                (nguoi_dung_id, loai, so_tien, danh_muc, mo_ta, ngay)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id
            """,
            (nguoi_dung_id, loai, so_tien, danh_muc, mo_ta, ngay),
        )
        dong = cur.fetchone()
        if dong is None:
            raise RuntimeError("Khong lay duoc id giao dich sau khi them.")
        return int(dong[0])


def lay_theo_id(db_url: str, id_giao_dich: int) -> GiaoDichLuuTru | None:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT id, nguoi_dung_id, loai, so_tien, danh_muc, mo_ta, ngay
            FROM giao_dich
            WHERE id = %s
            """,
            (id_giao_dich,),
        )
        dong = cur.fetchone()
        if dong is None:
            return None
        return _chuyen_dong_giao_dich(dong)


def lay_danh_sach(
    db_url: str,
    nguoi_dung_id: int,
    tu_ngay: date | None = None,
    den_ngay_truoc: date | None = None,
    ngay: date | None = None,
    loai: str | None = None,
    danh_muc: str | None = None,
    tu_khoa: str | None = None,
) -> list[GiaoDichLuuTru]:
    dieu_kien: list[str] = ["nguoi_dung_id = %s"]
    tham_so: list[object] = [nguoi_dung_id]

    if tu_ngay is not None:
        dieu_kien.append("ngay >= %s")
        tham_so.append(tu_ngay)
    if den_ngay_truoc is not None:
        dieu_kien.append("ngay < %s")
        tham_so.append(den_ngay_truoc)
    if ngay is not None:
        dieu_kien.append("ngay = %s")
        tham_so.append(ngay)
    if loai is not None:
        dieu_kien.append("loai = %s")
        tham_so.append(loai)
    if danh_muc is not None:
        dieu_kien.append("danh_muc = %s")
        tham_so.append(danh_muc)
    if tu_khoa is not None:
        dieu_kien.append("mo_ta ILIKE %s")
        tham_so.append(f"%{tu_khoa}%")

    cau_lenh = (
        "SELECT id, nguoi_dung_id, loai, so_tien, danh_muc, mo_ta, ngay "
        "FROM giao_dich "
        "WHERE " + " AND ".join(dieu_kien) + " "
        "ORDER BY ngay DESC, id DESC"
    )
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(cau_lenh, tuple(tham_so))
        cac_dong = cur.fetchall()
        ket_qua: list[GiaoDichLuuTru] = []
        for dong in cac_dong:
            ket_qua.append(_chuyen_dong_giao_dich(dong))
        return ket_qua


def cap_nhat_giao_dich(
    db_url: str,
    id_giao_dich: int,
    nguoi_dung_id: int,
    loai: str,
    so_tien: int,
    danh_muc: str,
    mo_ta: str,
    ngay: date,
) -> bool:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            UPDATE giao_dich
            SET loai = %s, so_tien = %s, danh_muc = %s, mo_ta = %s, ngay = %s
            WHERE id = %s AND nguoi_dung_id = %s
            """,
            (loai, so_tien, danh_muc, mo_ta, ngay, id_giao_dich, nguoi_dung_id),
        )
        return cur.rowcount > 0


def xoa_giao_dich(
    db_url: str,
    id_giao_dich: int,
    nguoi_dung_id: int,
) -> bool:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            DELETE FROM giao_dich
            WHERE id = %s AND nguoi_dung_id = %s
            """,
            (id_giao_dich, nguoi_dung_id),
        )
        return cur.rowcount > 0


def tong_hop_theo_danh_muc_trong_khoang(
    db_url: str,
    nguoi_dung_id: int,
    tu_ngay: date,
    den_ngay_truoc: date,
) -> list[TongHopDanhMucLoai]:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT loai, danh_muc, SUM(so_tien) AS tong_tien
            FROM giao_dich
            WHERE nguoi_dung_id = %s AND ngay >= %s AND ngay < %s
            GROUP BY loai, danh_muc
            ORDER BY tong_tien DESC, danh_muc ASC
            """,
            (nguoi_dung_id, tu_ngay, den_ngay_truoc),
        )
        cac_dong = cur.fetchall()
        ket_qua: list[TongHopDanhMucLoai] = []
        for dong in cac_dong:
            ket_qua.append(
                {
                    "loai": str(dong[0]),
                    "danh_muc": str(dong[1]),
                    "tong_tien": int(dong[2]),
                }
            )
        return ket_qua


def tong_hop_theo_thang(
    db_url: str,
    nguoi_dung_id: int,
) -> list[TongHopLoaiThang]:
    with psycopg.connect(db_url) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT TO_CHAR(ngay, 'YYYY-MM') AS thang, loai, SUM(so_tien) AS tong_tien
            FROM giao_dich
            WHERE nguoi_dung_id = %s
            GROUP BY TO_CHAR(ngay, 'YYYY-MM'), loai
            ORDER BY thang ASC, loai ASC
            """,
            (nguoi_dung_id,),
        )
        cac_dong = cur.fetchall()
        ket_qua: list[TongHopLoaiThang] = []
        for dong in cac_dong:
            ket_qua.append(
                {
                    "thang": str(dong[0]),
                    "loai": str(dong[1]),
                    "tong_tien": int(dong[2]),
                }
            )
        return ket_qua
