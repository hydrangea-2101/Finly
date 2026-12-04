from app.security import bao_mat


def test_bam_va_kiem_tra_mat_khau() -> None:
    bam_1 = bao_mat.bam_mat_khau("matkhau123")
    bam_2 = bao_mat.bam_mat_khau("matkhau123")

    assert bam_1 != bam_2
    assert bao_mat.kiem_tra_mat_khau("matkhau123", bam_1) is True
    assert bao_mat.kiem_tra_mat_khau("matkhau123", bam_2) is True
    assert bao_mat.kiem_tra_mat_khau("saimatkhau", bam_1) is False
    assert bao_mat.kiem_tra_mat_khau("matkhau123", "chuoi-khong-hop-le") is False
    assert bao_mat.kiem_tra_mat_khau("matkhau123", ":") is False


def test_tao_va_xac_thuc_token_thanh_cong() -> None:
    token = bao_mat.tao_token(id_nguoi_dung=42, secret_key="khoa-bi-mat")
    assert bao_mat.xac_thuc_token(token, "khoa-bi-mat") == 42


def test_xac_thuc_token_that_bai() -> None:
    token = bao_mat.tao_token(id_nguoi_dung=7, secret_key="khoa-a")

    assert bao_mat.xac_thuc_token(token, "khoa-b") is None
    assert bao_mat.xac_thuc_token("khong-co-dau-cham", "khoa-a") is None
    assert bao_mat.xac_thuc_token("a.b.c", "khoa-a") is None

    du_lieu, chu_ky = token.split(".")
    assert bao_mat.xac_thuc_token(f"{du_lieu}x.{chu_ky}", "khoa-a") is None
    assert bao_mat.xac_thuc_token(f"{du_lieu}.{chu_ky}0", "khoa-a") is None

    token_het_han = bao_mat.tao_token(
        id_nguoi_dung=7,
        secret_key="khoa-a",
        thoi_han_giay=-1,
    )
    assert bao_mat.xac_thuc_token(token_het_han, "khoa-a") is None


def test_tach_bearer_token() -> None:
    assert bao_mat.tach_bearer_token("Bearer abc.def") == "abc.def"
    assert bao_mat.tach_bearer_token(None) is None
    assert bao_mat.tach_bearer_token("Basic abc") is None
    assert bao_mat.tach_bearer_token("Bearer   ") is None
