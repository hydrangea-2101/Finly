# Finly — Ung dung Quan ly Chi tieu Ca nhan theo Thang

Finly la he thong Backend API (FastAPI + PostgreSQL) giup nguoi dung ghi chep khoan thu/chi theo ngay, dat han muc chi tieu theo tung thang, xem Tong quan thang theo danh muc va tu dong tich luy Tiet kiem qua cac thang.

## Kien truc thu muc

```text
Finly/
├── .github/workflows/ci.yml   # CI chay ruff, mypy --strict, tach, pytest + PostgreSQL
├── .env.example               # Mau bien moi truong
├── compose.yaml               # Dong goi tron bo db (PostgreSQL 16) + api (FastAPI) + frontend (Nginx)
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile
    ├── pyproject.toml         # Cau hinh ruff (E,F,W,I,B,A,SIM,PT,PGH) + mypy strict
    ├── tach.toml              # Do thi phu thuoc kien truc 1 chieu
    ├── requirements.txt
    ├── requirements-dev.txt
    ├── app/
    │   ├── config.py          # Doc bien moi truong (DATABASE_URL, SECRET_KEY)
    │   ├── main.py            # tao_ung_dung(), /health, xu ly loi 500
    │   ├── schemas/           # BaseModel vao & TypedDict noi bo/dau ra
    │   ├── security/          # Bam mat khau (PBKDF2 + Salt) va Token (HMAC)
    │   ├── repositories/      # Tang truy van PostgreSQL
    │   ├── services/          # Tang nghiep vu, danh muc, phan quyen, bao cao
    │   └── api/               # Tang cong HTTP FastAPI (/api/v1/...)
    └── tests/                 # Bo kiem thu tu dong pytest
└── frontend/
    ├── .dockerignore
    ├── Dockerfile             # Multi-stage Build (Node 24 build dist/ + Nginx phat tep tinh)
    └── src/                   # Giao dien React + Vite + Tailwind CSS
```

## Cac cong API chinh

- `GET /health` — kiem tra may chu dang hoat dong
- `POST /api/v1/dang-ky` — dang ky tai khoan (`email`, `ho_va_ten`, `mat_khau`)
- `POST /api/v1/dang-nhap` — dang nhap lay `Bearer Token`
- `GET /api/v1/danh-muc` — danh sach danh muc co dinh nhom `chi` va `thu`
- `POST /api/v1/giao-dich` — them giao dich thu/chi
- `GET /api/v1/giao-dich` — xem danh sach (loc theo `thang` hoac `ngay`, `loai`, `danh_muc`, `tu_khoa`)
- `GET / PUT / DELETE /api/v1/giao-dich/{id}` — xem chi tiet, sua, xoa giao dich
- `PUT / DELETE /api/v1/han-muc/{thang}` — dat/cap nhat hoac xoa han muc thang (`YYYY-MM`)
- `GET /api/v1/tong-quan/{thang}` — thong ke thu/chi, doi chieu han muc va chi tiet theo danh muc
- `GET /api/v1/tiet-kiem` — tong tiet kiem tich luy qua tat ca cac thang

## Chay nhanh bang Docker Compose

Tao tep `.env` tu `.env.example` (dien `POSTGRES_PASSWORD` va `SECRET_KEY`), sau do chay:

```powershell
docker compose up -d --build
```

Sau khi dung xong:
- Mo giao dien nguoi dung (Frontend `Nginx`) tai `http://localhost:3000`.
- Mo tai lieu API (Backend `FastAPI`) tai `http://localhost:8000/docs` hoac kiem tra `http://localhost:8000/health`.

## Chay truc tiep khong dung Docker

Can co san PostgreSQL dang chay, sau do dat 2 bien moi truong `DATABASE_URL` va `SECRET_KEY` trong Terminal:

```powershell
cd backend
pip install -r requirements.txt
$env:DATABASE_URL = "postgresql://finly:thay_mat_khau_o_day@localhost:5432/finly_db"
$env:SECRET_KEY = "thay_khoa_bi_mat_ngau_nhien_o_day"
uvicorn app.main:tao_ung_dung --factory --host 127.0.0.1 --port 8000
```

## Chay giao dien Frontend (React + Vite + Tailwind CSS)

Dam bao Backend dang chay tai `http://localhost:8000` (qua Docker Compose hoac `uvicorn`), sau do chay:

```powershell
cd frontend
npm install
npm run dev
```

Mo trinh duyet tai `http://localhost:5173` de su dung ung dung Finly.

## Chay bo rao chan kiem tra cuc bo

```powershell
cd backend
$env:TEST_DATABASE_URL = "postgresql://finly:thay_mat_khau_o_day@localhost:5432/finly_test"
ruff check .
mypy .
tach check
pytest -v
```
