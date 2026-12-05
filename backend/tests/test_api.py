import os

from fastapi.testclient import TestClient

from app.main import tao_ung_dung
from app.repositories import ket_noi


def _tao_client_sach() -> TestClient:
    db_url = os.environ.get("TEST_DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError("Chua cau hinh bien moi truong TEST_DATABASE_URL.")
    ket_noi.khoi_tao_db(db_url)
    ket_noi.xoa_sach_du_lieu(db_url)
    ung_dung = tao_ung_dung(db_url=db_url, secret_key="khoa-bi-mat-test-api")
    return TestClient(ung_dung)


def _dang_ky_va_lay_header(
    client: TestClient,
    email: str,
    ho_va_ten: str,
    mat_khau: str = "matkhau123",
) -> dict[str, str]:
    res_dk = client.post(
        "/api/v1/dang-ky",
        json={"email": email, "ho_va_ten": ho_va_ten, "mat_khau": mat_khau},
    )
    assert res_dk.status_code == 201
    res_dn = client.post(
        "/api/v1/dang-nhap",
        json={"email": email, "mat_khau": mat_khau},
    )
    assert res_dn.status_code == 200
    token = res_dn.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_va_danh_muc() -> None:
    client = _tao_client_sach()

    res_health = client.get("/health")
    assert res_health.status_code == 200
    assert res_health.json() == {"status": "ok"}

    res_dm = client.get("/api/v1/danh-muc")
    assert res_dm.status_code == 200
    du_lieu = res_dm.json()
    assert "an_uong" in du_lieu["chi"]
    assert "chi_khac" in du_lieu["chi"]
    assert "luong" in du_lieu["thu"]
    assert "thu_nhap_khac" in du_lieu["thu"]


def test_cors_header_cho_phep_frontend() -> None:
    client = _tao_client_sach()

    res_cho_phep = client.get(
        "/api/v1/danh-muc",
        headers={"Origin": "http://localhost:5173"},
    )
    assert res_cho_phep.status_code == 200
    assert (
        res_cho_phep.headers.get("access-control-allow-origin")
        == "http://localhost:5173"
    )

    res_khong_cho_phep = client.get(
        "/api/v1/danh-muc",
        headers={"Origin": "http://web-la.example.com"},
    )
    assert res_khong_cho_phep.headers.get("access-control-allow-origin") is None


def test_tai_khoan_dang_ky_dang_nhap_va_ma_loi() -> None:
    client = _tao_client_sach()

    res_ok = client.post(
        "/api/v1/dang-ky",
        json={
            "email": "An@Example.com",
            "ho_va_ten": "Nguyen Van An",
            "mat_khau": "123456",
        },
    )
    assert res_ok.status_code == 201
    assert res_ok.json() == {
        "id": 1,
        "email": "an@example.com",
        "ho_va_ten": "Nguyen Van An",
    }

    res_trung = client.post(
        "/api/v1/dang-ky",
        json={"email": "an@example.com", "ho_va_ten": "Khac", "mat_khau": "abcdef"},
    )
    assert res_trung.status_code == 409

    res_email_sai = client.post(
        "/api/v1/dang-ky",
        json={"email": "khong-hop-le", "ho_va_ten": "An", "mat_khau": "123456"},
    )
    assert res_email_sai.status_code == 400

    res_mk_ngan = client.post(
        "/api/v1/dang-ky",
        json={"email": "b@example.com", "ho_va_ten": "B", "mat_khau": "123"},
    )
    assert res_mk_ngan.status_code == 400

    res_dn_ok = client.post(
        "/api/v1/dang-nhap",
        json={"email": "an@example.com", "mat_khau": "123456"},
    )
    assert res_dn_ok.status_code == 200
    assert res_dn_ok.json()["ho_va_ten"] == "Nguyen Van An"
    assert res_dn_ok.json()["token"]

    res_sai_email = client.post(
        "/api/v1/dang-nhap",
        json={"email": "sai@example.com", "mat_khau": "123456"},
    )
    res_sai_mk = client.post(
        "/api/v1/dang-nhap",
        json={"email": "an@example.com", "mat_khau": "saimatkhau"},
    )
    assert res_sai_email.status_code == 401
    assert res_sai_mk.status_code == 401
    assert res_sai_email.json()["detail"] == res_sai_mk.json()["detail"]


def test_giao_dich_crud_loc_va_phan_quyen_http() -> None:
    client = _tao_client_sach()
    assert client.get("/api/v1/giao-dich").status_code == 401
    assert client.get("/api/v1/tiet-kiem").status_code == 401

    h_an = _dang_ky_va_lay_header(client, "an@example.com", "An")
    h_binh = _dang_ky_va_lay_header(client, "binh@example.com", "Binh")

    res_422 = client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={"loai": "chi", "so_tien": "khong-phai-so", "danh_muc": "an_uong"},
    )
    assert res_422.status_code == 422

    res_400 = client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "chi",
            "so_tien": 50_000,
            "danh_muc": "luong",
            "mo_ta": "Sai nhom",
            "ngay": "2026-12-04",
        },
    )
    assert res_400.status_code == 400

    res_tao = client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "chi",
            "so_tien": 55_000,
            "danh_muc": "an_uong",
            "mo_ta": "Pho bo",
            "ngay": "2026-12-04",
        },
    )
    assert res_tao.status_code == 201
    id_gd = res_tao.json()["id"]

    assert client.get(f"/api/v1/giao-dich/{id_gd}", headers=h_an).status_code == 200
    assert client.get(f"/api/v1/giao-dich/{id_gd}", headers=h_binh).status_code == 403
    assert client.get("/api/v1/giao-dich/9999", headers=h_an).status_code == 404
    assert client.get("/api/v1/giao-dich/0", headers=h_an).status_code == 400

    res_loc = client.get(
        "/api/v1/giao-dich",
        headers=h_an,
        params={"ngay": "2026-12-04", "loai": "chi", "tu_khoa": "pho"},
    )
    assert res_loc.status_code == 200
    assert len(res_loc.json()) == 1
    assert res_loc.json()[0]["id"] == id_gd

    res_chong = client.get(
        "/api/v1/giao-dich",
        headers=h_an,
        params={"thang": "2026-12", "ngay": "2026-12-04"},
    )
    assert res_chong.status_code == 400

    res_sua_trom = client.put(
        f"/api/v1/giao-dich/{id_gd}",
        headers=h_binh,
        json={
            "loai": "chi",
            "so_tien": 99_000,
            "danh_muc": "an_uong",
            "mo_ta": "Sua trom",
            "ngay": "2026-12-04",
        },
    )
    assert res_sua_trom.status_code == 403

    res_sua = client.put(
        f"/api/v1/giao-dich/{id_gd}",
        headers=h_an,
        json={
            "loai": "chi",
            "so_tien": 65_000,
            "danh_muc": "an_uong",
            "mo_ta": "Pho dac biet",
            "ngay": "2026-12-04",
        },
    )
    assert res_sua.status_code == 200

    res_xoa_trom = client.delete(f"/api/v1/giao-dich/{id_gd}", headers=h_binh)
    assert res_xoa_trom.status_code == 403
    assert client.delete(f"/api/v1/giao-dich/{id_gd}", headers=h_an).status_code == 200
    assert client.delete(f"/api/v1/giao-dich/{id_gd}", headers=h_an).status_code == 404


def test_han_muc_tong_quan_va_tiet_kiem_http() -> None:
    client = _tao_client_sach()
    h_an = _dang_ky_va_lay_header(client, "an@example.com", "An")

    assert (
        client.put(
            "/api/v1/han-muc/2026-13",
            headers=h_an,
            json={"so_tien_han_muc": 5_000_000},
        ).status_code
        == 400
    )
    assert (
        client.put(
            "/api/v1/han-muc/2026-11",
            headers=h_an,
            json={"so_tien_han_muc": 0},
        ).status_code
        == 400
    )

    res_hm = client.put(
        "/api/v1/han-muc/2026-11",
        headers=h_an,
        json={"so_tien_han_muc": 5_000_000},
    )
    assert res_hm.status_code == 200
    assert res_hm.json() == {"thang": "2026-11", "so_tien_han_muc": 5_000_000}

    client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "thu",
            "so_tien": 10_000_000,
            "danh_muc": "luong",
            "mo_ta": "Luong T11",
            "ngay": "2026-11-01",
        },
    )
    client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "chi",
            "so_tien": 6_000_000,
            "danh_muc": "nha_o",
            "mo_ta": "Tien nha",
            "ngay": "2026-11-05",
        },
    )
    client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "thu",
            "so_tien": 3_000_000,
            "danh_muc": "luong",
            "mo_ta": "Luong T12",
            "ngay": "2026-12-01",
        },
    )
    client.post(
        "/api/v1/giao-dich",
        headers=h_an,
        json={
            "loai": "chi",
            "so_tien": 4_500_000,
            "danh_muc": "an_uong",
            "mo_ta": "An uong T12",
            "ngay": "2026-12-10",
        },
    )

    res_tq = client.get("/api/v1/tong-quan/2026-11", headers=h_an)
    assert res_tq.status_code == 200
    assert res_tq.json() == {
        "thang": "2026-11",
        "tong_thu": 10_000_000,
        "tong_chi": 6_000_000,
        "chenh_lech": 4_000_000,
        "han_muc": 5_000_000,
        "con_lai_trong_han_muc": -1_000_000,
        "vuot_han_muc": True,
        "chi_theo_danh_muc": [{"danh_muc": "nha_o", "tong_tien": 6_000_000}],
        "thu_theo_danh_muc": [{"danh_muc": "luong", "tong_tien": 10_000_000}],
    }

    h_binh = _dang_ky_va_lay_header(client, "binh@example.com", "Binh")
    res_tq_binh = client.get("/api/v1/tong-quan/2026-11", headers=h_binh)
    assert res_tq_binh.status_code == 200
    assert res_tq_binh.json()["han_muc"] is None
    assert res_tq_binh.json()["vuot_han_muc"] is False

    res_tk = client.get("/api/v1/tiet-kiem", headers=h_an)
    assert res_tk.status_code == 200
    assert res_tk.json() == {
        "tong_tiet_kiem": 2_500_000,
        "chi_tiet_theo_thang": [
            {
                "thang": "2026-11",
                "tong_thu": 10_000_000,
                "tong_chi": 6_000_000,
                "chenh_lech": 4_000_000,
            },
            {
                "thang": "2026-12",
                "tong_thu": 3_000_000,
                "tong_chi": 4_500_000,
                "chenh_lech": -1_500_000,
            },
        ],
    }

    assert client.delete("/api/v1/han-muc/2026-11", headers=h_an).status_code == 200
    assert client.delete("/api/v1/han-muc/2026-11", headers=h_an).status_code == 404
    res_tq_sau_xoa = client.get("/api/v1/tong-quan/2026-11", headers=h_an)
    assert res_tq_sau_xoa.json()["han_muc"] is None
    assert res_tq_sau_xoa.json()["vuot_han_muc"] is False


def test_loi_he_thong_500_an_chi_tiet() -> None:
    ung_dung_loi = tao_ung_dung(
        db_url=(
            "postgresql://user_bi_mat:mat_khau_bi_mat"
            "@127.0.0.1:59999/khong_ton_tai?connect_timeout=1"
        ),
        secret_key="khoa-test",
        khoi_tao_du_lieu=False,
    )
    client = TestClient(ung_dung_loi, raise_server_exceptions=False)

    res = client.post(
        "/api/v1/dang-nhap",
        json={"email": "an@example.com", "mat_khau": "123456"},
    )
    assert res.status_code == 500
    noi_dung = res.json()["detail"]
    assert noi_dung == "Loi he thong, vui long thu lai sau."
    assert "mat_khau_bi_mat" not in noi_dung
    assert "postgresql://" not in noi_dung
