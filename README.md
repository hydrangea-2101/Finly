# Finly — Ung dung Quan ly Chi tieu Ca nhan theo Thang

Finly la he thong Backend API (FastAPI + PostgreSQL) giup nguoi dung ghi chep khoan thu/chi theo ngay, dat han muc chi tieu theo tung thang, theo doi Tong quan thang theo danh muc va tu dong tich luy Tiet kiem qua cac thang.

## Kien truc thu muc

```text
Finly/
├── .github/workflows/ci.yml   # CI chay ruff, mypy --strict, tach, pytest + PostgreSQL
├── .env.example               # Mau bien moi truong
├── compose.yaml               # Dong goi db (PostgreSQL 16) + api (FastAPI)
└── backend/
    ├── Dockerfile
    ├── pyproject.toml         # Cau hinh ruff va mypy strict
    ├── tach.toml              # Do thi phu thuoc kien truc 1 chieu
    ├── requirements.txt
    ├── requirements-dev.txt
    ├── app/
    │   ├── config.py          # Doc bien moi truong
    │   ├── schemas/           # Kieu du lieu vao/ra (BaseModel, TypedDict)
    │   ├── security/          # Bam mat khau (PBKDF2 + Salt) va Token (HMAC)
    │   ├── repositories/      # Tang truy van PostgreSQL
    │   ├── services/          # Tang nghiep vu, danh muc, phan quyen, bao cao
    │   └── api/               # Tang cong HTTP FastAPI (/api/v1/...)
    └── tests/                 # Bo kiem thu tu dong pytest
```
