from datetime import date

from app.schemas.giao_dich import DanhMucHeThong

DANH_MUC_CHI: tuple[str, ...] = (
    "an_uong",
    "nha_o",
    "di_chuyen",
    "mua_sam",
    "giai_tri",
    "suc_khoe",
    "hoc_tap",
    "chi_khac",
)

DANH_MUC_THU: tuple[str, ...] = (
    "luong",
    "thuong",
    "dau_tu",
    "thu_nhap_khac",
)


def lay_danh_muc() -> DanhMucHeThong:
    return {
        "chi": list(DANH_MUC_CHI),
        "thu": list(DANH_MUC_THU),
    }


def kiem_tra_loai(loai: str) -> str:
    loai_chuan = loai.strip()
    if loai_chuan not in ("chi", "thu"):
        raise ValueError("Loai giao dich chi nhan 'chi' hoac 'thu'.")
    return loai_chuan


def kiem_tra_danh_muc_hop_le(danh_muc: str) -> str:
    danh_muc_chuan = danh_muc.strip()
    if danh_muc_chuan not in DANH_MUC_CHI and danh_muc_chuan not in DANH_MUC_THU:
        raise ValueError("Danh muc khong hop le.")
    return danh_muc_chuan


def kiem_tra_loai_va_danh_muc(loai: str, danh_muc: str) -> tuple[str, str]:
    loai_chuan = kiem_tra_loai(loai)
    danh_muc_chuan = danh_muc.strip()
    if loai_chuan == "chi" and danh_muc_chuan not in DANH_MUC_CHI:
        raise ValueError("Danh muc khong thuoc nhom chi.")
    if loai_chuan == "thu" and danh_muc_chuan not in DANH_MUC_THU:
        raise ValueError("Danh muc khong thuoc nhom thu.")
    return loai_chuan, danh_muc_chuan


def phan_tich_ngay(ngay_str: str) -> date:
    chuoi = ngay_str.strip()
    if len(chuoi) != 10 or chuoi[4] != "-" or chuoi[7] != "-":
        raise ValueError("Ngay phai co dinh dang YYYY-MM-DD.")
    try:
        return date.fromisoformat(chuoi)
    except ValueError:
        raise ValueError("Ngay khong hop le.") from None


def phan_tich_thang(thang_str: str) -> tuple[str, date, date]:
    chuoi = thang_str.strip()
    if len(chuoi) != 7 or chuoi[4] != "-":
        raise ValueError("Thang phai co dinh dang YYYY-MM.")
    nam_chu = chuoi[:4]
    thang_chu = chuoi[5:]
    if not nam_chu.isdigit() or not thang_chu.isdigit():
        raise ValueError("Thang phai co dinh dang YYYY-MM.")

    nam = int(nam_chu)
    thang = int(thang_chu)
    if nam < 1900 or nam > 9999 or thang < 1 or thang > 12:
        raise ValueError("Thang khong hop le.")

    tu_ngay = date(nam, thang, 1)
    if thang == 12:
        return chuoi, tu_ngay, date(nam + 1, 1, 1)
    return chuoi, tu_ngay, date(nam, thang + 1, 1)
