# Sentinel AI

Sentinel AI infratuzilma monitoringi uchun mahalliy ishlaydigan platforma. Sprint 1 tarkibiga FastAPI, Next.js, PostgreSQL va Redis kiradi. Dashboard namuna ma’lumotlarini ko‘rsatadi.

## Mahalliy ishga tushirish

WSL2 Ubuntu’da Docker Desktop integratsiyasini yoqing. Docker Compose v2 va OpenSSL kerak. Buyruqlarni repozitoriy ildizidan bajaring.

```sh
cp .env.example .env
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env
docker compose --env-file .env -f infra/docker/compose.yaml up --build --wait
```

| Manzil | Vazifasi |
| --- | --- |
| http://127.0.0.1:3000 | Demo dashboard |
| http://127.0.0.1:3000/health | Web jarayoni holati |
| http://127.0.0.1:8000/health | API jarayoni holati |
| http://127.0.0.1:8000/health/ready | PostgreSQL va Redis tayyorligi. Bog‘liqlik ishlamasa, HTTP 503 qaytadi. |
| http://127.0.0.1:8000/docs | OpenAPI interfeysi |

PostgreSQL va Redis Compose tarmog‘ida ishlaydi. API va web portlari faqat loopback manzilida ochiladi. Portlar band bo‘lsa, `.env` ichida `API_PORT` va `WEB_PORT` qiymatlarini o‘zgartiring.

```sh
docker compose --env-file .env -f infra/docker/compose.yaml down
```

Bu buyruq PostgreSQL va Redis ma’lumotlarini Docker volume’larida saqlaydi. PostgreSQL paroli volume birinchi marta ishga tushganda o‘rnatiladi. Hozircha ilova jadvallari va migratsiyalar yo‘q.

## Tekshiruvlar

Docker steki ishlayotganida Node.js 24 bilan smoke testni bajaring. Portlarni o‘zgartirgan bo‘lsangiz, `API_URL` va `WEB_URL` orqali tegishli manzillarni bering.

```sh
npm --prefix apps/web run test:smoke
```

Docker’dan tashqarida Python 3.12 va Node.js 24 bilan lint, unit test va build ishlaydi.

```sh
python3.12 -m venv .venv
. .venv/bin/activate
pip install -r apps/api/requirements-dev.txt
ruff check apps/api services/ai-gateway
ruff format --check apps/api services/ai-gateway
(cd apps/api && python -m unittest discover -s tests -v)
(cd services/ai-gateway && python -m unittest discover -s tests -v)
npm --prefix apps/web ci
npm --prefix apps/web run lint
npm --prefix apps/web run build
```

`services/ai-gateway` tarkibida oflayn mock va kelajakdagi Ollama hamda tashqi API adapterlari uchun interfeyslar bor. Bu sprintda dashboard uchun GPU yoki model serveri talab qilinmaydi.

[Loyiha rejasi](docs/MASTER_PLAN.md)
