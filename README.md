# SkinAura

SkinAura is a full-stack dermatology screening and consultation platform consisting of:

- **`backend/`** — Django REST Framework API with SimpleJWT auth and MySQL database (`skinaura`)
- **`android/`** — Native Java Android application (Patient & Doctor portals)
- **`web-app/`** — React + Vite + TypeScript + Tailwind CSS web application connected to the same Django API and MySQL database

## Quick Start

### Backend
```bash
cd backend
python manage.py runserver 8000
```

### Web App
```bash
cd web-app
npm install
npm run dev
```
Open `http://localhost:5173`. See [web-app/README.md](web-app/README.md) for full documentation.

### Android App
Open `android/` in Android Studio, update `BASE_URL` in `ApiClient.java` to your backend LAN IP if needed, and run.
