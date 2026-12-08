from pathlib import Path

from scripts.kiem_tra_luat_rieng import chay_cli, kiem_tra_thu_muc


def _tao_tep(thu_muc_goc: Path, duong_dan_tuong_doi: str, noi_dung: str) -> Path:
    duong_dan = thu_muc_goc / duong_dan_tuong_doi
    duong_dan.parent.mkdir(parents=True, exist_ok=True)
    duong_dan.write_text(noi_dung, encoding="utf-8")
    return duong_dan


def test_finly001_bat_fstring_trong_execute_va_bo_qua_tham_so_an_toan(
    tmp_path: Path,
) -> None:
    _tao_tep(
        tmp_path,
        "app/repositories/giao_dich.py",
        (
            'def tai(cur, uid):\n'
            '    cur.execute("SELECT * FROM giao_dich WHERE id = %s", (uid,))\n'
            '    cur.execute(f"SELECT * FROM giao_dich WHERE id = {uid}")\n'
        ),
    )

    loi = kiem_tra_thu_muc(tmp_path / "app", tmp_path)

    assert len(loi) == 1
    assert "app/repositories/giao_dich.py:3: [FINLY001]" in loi[0]


def test_finly002_cho_phep_trong_config_va_cam_ngoai_config(
    tmp_path: Path,
) -> None:
    _tao_tep(
        tmp_path,
        "app/config.py",
        (
            "import os\n"
            'DB = os.environ["DATABASE_URL"]\n'
            'KEY = os.getenv("SECRET_KEY")\n'
        ),
    )
    _tao_tep(
        tmp_path,
        "app/services/giao_dich.py",
        (
            "import os\n"
            'A = os.environ.get("SECRET_KEY")\n'
            'B = os.getenv("DATABASE_URL")\n'
        ),
    )

    loi = kiem_tra_thu_muc(tmp_path / "app", tmp_path)

    assert len(loi) == 2
    assert "app/services/giao_dich.py:2: [FINLY002]" in loi[0]
    assert "app/services/giao_dich.py:3: [FINLY002]" in loi[1]


def test_finly003_bat_print_that_va_bo_qua_chu_thich_chuoi_phuong_thuc(
    tmp_path: Path,
) -> None:
    _tao_tep(
        tmp_path,
        "app/services/bao_cao.py",
        (
            "# Khong dung print() o day\n"
            'thong_bao = "Bam nut print(hoa_don)"\n'
            "may_in.print(thong_bao)\n"
            'print("Loi debug quen xoa")\n'
        ),
    )

    loi = kiem_tra_thu_muc(tmp_path / "app", tmp_path)

    assert len(loi) == 1
    assert "app/services/bao_cao.py:4: [FINLY003]" in loi[0]


def test_chay_cli_tra_ma_thoat_0_khi_sach_va_1_khi_vi_pham(
    tmp_path: Path,
) -> None:
    _tao_tep(
        tmp_path,
        "app/services/sach.py",
        "def cong(a: int, b: int) -> int:\n    return a + b\n",
    )
    assert chay_cli(tmp_path / "app", tmp_path) == 0

    _tao_tep(
        tmp_path,
        "app/services/vi_pham.py",
        'print("vi pham")\n',
    )
    assert chay_cli(tmp_path / "app", tmp_path) == 1
