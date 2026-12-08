import ast
import sys
from pathlib import Path

TEP_CAU_HINH_DUOC_PHEP = "app/config.py"


def kiem_tra_tep(duong_dan: Path, thu_muc_goc: Path) -> list[str]:
    duong_dan_tuong_doi = duong_dan.relative_to(thu_muc_goc).as_posix()
    noi_dung = duong_dan.read_text(encoding="utf-8")
    cay = ast.parse(noi_dung, filename=duong_dan_tuong_doi)

    ds_loi: list[str] = []

    for nut in ast.walk(cay):
        if (
            isinstance(nut, ast.Call)
            and isinstance(nut.func, ast.Attribute)
            and nut.func.attr == "execute"
            and len(nut.args) > 0
            and isinstance(nut.args[0], ast.JoinedStr)
        ):
            ds_loi.append(
                f"{duong_dan_tuong_doi}:{nut.lineno}: [FINLY001] "
                "Cam ghep f-string truc tiep vao .execute()"
            )

        if duong_dan_tuong_doi != TEP_CAU_HINH_DUOC_PHEP:
            if (
                isinstance(nut, ast.Attribute)
                and isinstance(nut.value, ast.Name)
                and nut.value.id == "os"
                and nut.attr == "environ"
            ):
                ds_loi.append(
                    f"{duong_dan_tuong_doi}:{nut.lineno}: [FINLY002] "
                    "Cam doc os.environ ngoai app/config.py"
                )

            if (
                isinstance(nut, ast.Call)
                and isinstance(nut.func, ast.Attribute)
                and isinstance(nut.func.value, ast.Name)
                and nut.func.value.id == "os"
                and nut.func.attr == "getenv"
            ):
                ds_loi.append(
                    f"{duong_dan_tuong_doi}:{nut.lineno}: [FINLY002] "
                    "Cam goi os.getenv() ngoai app/config.py"
                )

        if (
            isinstance(nut, ast.Call)
            and isinstance(nut.func, ast.Name)
            and nut.func.id == "print"
        ):
            ds_loi.append(
                f"{duong_dan_tuong_doi}:{nut.lineno}: [FINLY003] "
                "Cam goi print() trong backend/app/"
            )

    ds_loi.sort()
    return ds_loi


def kiem_tra_thu_muc(thu_muc_app: Path, thu_muc_goc: Path) -> list[str]:
    tat_ca_loi: list[str] = []
    for tep in sorted(thu_muc_app.rglob("*.py")):
        tat_ca_loi.extend(kiem_tra_tep(tep, thu_muc_goc))
    return tat_ca_loi


def chay_cli(thu_muc_app: Path, thu_muc_goc: Path) -> int:
    tat_ca_loi = kiem_tra_thu_muc(thu_muc_app, thu_muc_goc)
    if len(tat_ca_loi) > 0:
        for loi in tat_ca_loi:
            print(loi)
        return 1

    print("Custom Lint (AST): Dat 100% (0 vi pham).")
    return 0


if __name__ == "__main__":
    thu_muc_goc = Path(__file__).resolve().parent.parent
    thu_muc_app = thu_muc_goc / "app"
    sys.exit(chay_cli(thu_muc_app, thu_muc_goc))
