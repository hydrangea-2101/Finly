import base64
import hashlib
import hmac
import json
import secrets
import time

SO_VONG_BAM = 100_000
THOI_HAN_TOKEN_MAC_DINH = 3600


def bam_mat_khau(mat_khau: str) -> str:
    salt = secrets.token_hex(16)
    ket_qua = hashlib.pbkdf2_hmac(
        "sha256",
        mat_khau.encode("utf-8"),
        salt.encode("utf-8"),
        SO_VONG_BAM,
    )
    return f"{salt}:{ket_qua.hex()}"


def kiem_tra_mat_khau(mat_khau: str, mat_khau_bam: str) -> bool:
    phan = mat_khau_bam.split(":")
    if len(phan) != 2:
        return False
    salt, bam_goc = phan
    if not salt or not bam_goc:
        return False
    bam_thu = hashlib.pbkdf2_hmac(
        "sha256",
        mat_khau.encode("utf-8"),
        salt.encode("utf-8"),
        SO_VONG_BAM,
    ).hex()
    return hmac.compare_digest(bam_thu, bam_goc)


def _ky_chuoi(du_lieu_ma_hoa: str, secret_key: str) -> str:
    return hmac.new(
        secret_key.encode("utf-8"),
        du_lieu_ma_hoa.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


def tao_token(
    id_nguoi_dung: int,
    secret_key: str,
    thoi_han_giay: int = THOI_HAN_TOKEN_MAC_DINH,
) -> str:
    noi_dung = {
        "uid": id_nguoi_dung,
        "exp": int(time.time()) + thoi_han_giay,
    }
    chuoi_json = json.dumps(noi_dung, separators=(",", ":")).encode("utf-8")
    du_lieu_ma_hoa = base64.urlsafe_b64encode(chuoi_json).decode("ascii")
    chu_ky = _ky_chuoi(du_lieu_ma_hoa, secret_key)
    return f"{du_lieu_ma_hoa}.{chu_ky}"


def xac_thuc_token(token: str, secret_key: str) -> int | None:
    phan = token.split(".")
    if len(phan) != 2:
        return None
    du_lieu_ma_hoa, chu_ky = phan
    if not du_lieu_ma_hoa or not chu_ky:
        return None

    chu_ky_dung = _ky_chuoi(du_lieu_ma_hoa, secret_key)
    if not hmac.compare_digest(chu_ky, chu_ky_dung):
        return None

    try:
        chuoi_json = base64.urlsafe_b64decode(du_lieu_ma_hoa.encode("ascii"))
        du_lieu: object = json.loads(chuoi_json.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None

    if not isinstance(du_lieu, dict):
        return None

    uid = du_lieu.get("uid")
    exp = du_lieu.get("exp")
    if isinstance(uid, bool) or not isinstance(uid, int):
        return None
    if isinstance(exp, bool) or not isinstance(exp, int):
        return None
    if int(time.time()) > exp:
        return None
    return uid


def tach_bearer_token(authorization: str | None) -> str | None:
    if authorization is None:
        return None
    tien_to = "Bearer "
    if not authorization.startswith(tien_to):
        return None
    token = authorization[len(tien_to) :].strip()
    if not token:
        return None
    return token
