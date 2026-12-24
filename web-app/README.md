# SkinAura Web Application (React + Vite + TypeScript)

Responsive web portal built alongside the existing **SkinAura Android app**, connected directly to the shared **Django REST Framework backend** and **MySQL database** (`skinaura`).

> **Important:** The existing Android application, Django backend, and MySQL database were **not modified**.

---

## Technology Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4
- **Routing:** React Router DOM (with `React.lazy` route-based code splitting)
- **HTTP Client:** Axios (centralized client with JWT Bearer interceptor & 401 expiry handling)
- **Icons:** Lucide React
- **Backend (Existing):** Django + Django REST Framework + SimpleJWT + MySQL (`localhost:3306/skinaura`)

---

## System Architecture

```text
Existing Android App (Java)   ┐
                              ├──▶ Existing Django REST API (/api/*) ──▶ Shared MySQL DB (skinaura)
New React + Vite Web App      ┘    (via Vite dev proxy in dev)
```

---

## Folder Structure

```text
web-app/
├── .env / .env.example          # Backend URL config (empty in dev to use Vite proxy)
├── vite.config.ts               # Proxies /api and /media to http://127.0.0.1:8000
└── src/
    ├── components/ui/           # Button, Card, Input, Badge, Modal, Feedback/Skeleton
    ├── data/articles.ts         # Dermatologist skin guide content (matching Android)
    ├── hooks/useDebounce.ts     # Debounced search hook
    ├── layouts/                 # PatientLayout & DoctorLayout (responsive sidebar + topbar)
    ├── pages/
    │   ├── LandingPage.tsx
    │   ├── LoginPage.tsx
    │   ├── RegisterPage.tsx
    │   ├── ForgotPasswordPage.tsx
    │   ├── patient/             # Dashboard, Scan, Book, History, Review, CaseDetail, Profile, Articles, Notifications
    │   └── doctor/              # Dashboard, Cases, CaseReview, Profile, Notifications
    ├── routes/ProtectedRoute.tsx
    ├── services/                # api.ts, authService, scanService, consultationService, profileService, doctorService
    ├── store/                   # AuthContext & ToastContext
    ├── types/index.ts           # Shared TypeScript interfaces matching Django serializers
    └── utils/                   # media.ts (URL resolution, error parsing), storage.ts
```

---

## Android vs. Web Feature Comparison

| Feature | Android | Web | Backend Endpoint |
|---|---|---|---|
| Login (JWT Email + Password) | `SignInActivity` | `/login` | `POST /api/token/` |
| Register (Patient / Doctor) | `SignUpActivity` | `/register` | `POST /api/register/` |
| Forgot / Reset Password | Backend endpoint | `/forgot-password` | `POST /api/simple-reset-password/` |
| Patient Dashboard | `HomeActivity` | `/patient/dashboard` | `patient/profile/`, `my-scans/count/`, `consultation/history/`, `doctors/`, `patient/latest-case/` |
| Skin Scan Upload & Results | `ScanActivity`, `ScanResultsActivity` | `/patient/scan` | `POST /api/scan/detect/` |
| Book Consultation | `BookConsultationActivity` | `/patient/consultations/book` | `GET /api/doctors/`, `POST /api/consultation/create/` |
| History (Scans & Consultations) | `HistoryActivity` | `/patient/history` | `scan/history/`, `delete-scan/<id>/`, `consultation/history/`, `consultation/delete/<id>/` |
| Doctor Review (Latest Record) | `ArticlesActivity` | `/patient/review` | `GET /api/patient/latest-case/` |
| Patient Case Detail | Backend endpoint | `/patient/cases/:id` | `GET /api/patient/case/<id>/` |
| Patient Profile + Image Upload | `ProfileActivity`, `EditProfileActivity` | `/patient/profile` | `GET/PUT /api/patient/profile/` |
| Skin Guide / Articles | `ArticleDetailsActivity` | `/patient/articles` | Static educational content |
| Doctor Dashboard | `DoctorDashboardActivity` | `/doctor/dashboard` | `doctor/dashboard/stats/`, `doctor/patient-cases/` |
| Doctor Patient Cases | `PatientCasesActivity` | `/doctor/cases` | `GET /api/doctor/patient-cases/` |
| Doctor Case Review & Submit | `CaseReviewActivity` | `/doctor/cases/:id` | `GET/PUT /api/doctor/case/<id>/` |
| Doctor Profile + Image Upload | `DoctorEditProfileActivity` | `/doctor/profile` | `GET/PUT /api/doctor/profile/` |
| Notifications | `NotificationsActivity` / `DoctorNotificationsActivity` | Derived live views | Derived from live consultations/cases |
| AI Assist / Chat | UI-only in Android | Not invented | No LLM/RAG endpoint in backend |

---

## Local Setup & Running

### 1. Start the Django backend (in Terminal 1)

```powershell
cd C:\Users\Rahul\OneDrive\Desktop\skinaura\skinaura
C:\Users\Rahul\OneDrive\Desktop\skinaura\venv\Scripts\python.exe manage.py runserver 8000
```

Make sure MySQL is running on `localhost:3306` with the `skinaura` database imported.

### 2. Start the React + Vite web app (in Terminal 2)

```powershell
cd C:\Users\Rahul\OneDrive\Desktop\skinaura\web-app
npm.cmd run dev
```

Open `http://localhost:5173` in your browser. All `/api/*` and `/media/*` requests are proxied automatically to `http://127.0.0.1:8000`.

### 3. Production Build

```powershell
npm.cmd run build
```

For production deployment where frontend and backend live on different origins, set:

```env
VITE_API_BASE_URL=https://api.yourdomain.com
VITE_MEDIA_BASE_URL=https://api.yourdomain.com
```

and enable CORS on the Django server for your frontend origin.

---

## Verification & Known Limitations

- **Verified:** TypeScript compilation and Vite production bundle build (`npm.cmd run build`).
- **Not verified live:** End-to-end live login/CRUD against your running MySQL + Django server (MySQL/Django were not started during build).
- **Known backend limitations (kept untouched per instructions):**
  1. The workspace backend is **Django + DRF + MySQL** (not PHP).
  2. `ml/` is empty; `POST /api/scan/detect/` returns a baseline static screening result (`Psoriasis`, `85.0%`) while saving the uploaded image in MySQL.
  3. No LLM / SLM / RAG / chat backend endpoints exist.
  4. `django-cors-headers` is not installed in Django, so local dev relies on the Vite proxy.
  5. `simple-reset-password` resets by email directly without OTP verification.
