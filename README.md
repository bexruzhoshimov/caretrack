# CareTrack Clinic — Medical Records Management System (MRMS)

A production-quality full stack web application for managing doctors, patients, and illness/diagnosis records at a multi-department private medical centre. Built for the BTEC Level 3 Unit 25 Full Stack Programming assignment.

## Tech stack

| Layer        | Technology                                |
|--------------|-------------------------------------------|
| Frontend     | React 18 + Vite, React Router 6           |
| Backend      | Node.js + Express.js                      |
| Database     | SQLite (better-sqlite3)                   |
| Auth         | JWT (jsonwebtoken + bcryptjs)             |
| Styling      | Tailwind CSS                              |
| HTTP         | Axios                                     |
| Icons        | Lucide React                              |

## Setup & run

Prerequisites: Node.js 18+ and npm.

### Backend

```bash
cd backend
npm install
cp .env.example .env       # adjust JWT_SECRET as needed
npm run dev                # http://localhost:5000
```

The first run automatically creates `database/caretrack.db`, applies all migrations, and inserts seed data (3 demo users, 4 doctors, 6 patients, 9 illness records).

> If port 5000 is occupied (macOS AirPlay), run `PORT=5099 npm run dev` and update `frontend/.env` to match.

### Frontend

```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```

## Default login credentials

| Role          | Email                         | Password    |
|---------------|-------------------------------|-------------|
| Admin         | admin@caretrack.com           | admin123    |
| Clinician     | clinician@caretrack.com       | clinic123   |
| Receptionist  | reception@caretrack.com       | recept123   |

## Role-based access matrix

| Action                          | admin | clinician | receptionist |
|---------------------------------|:-----:|:---------:|:------------:|
| Doctors — list / view           |   ✅   |     ✅     |       ✅      |
| Doctors — create / update / delete |  ✅ |     ❌     |       ❌      |
| Patients — list / view          |   ✅   |     ✅     |       ✅      |
| Patients — create               |   ✅   |     ❌     |       ✅      |
| Patients — update               |   ✅   |     ✅     |       ❌      |
| Patients — delete               |   ✅   |     ❌     |       ❌      |
| Illnesses — list / view         |   ✅   |     ✅     |       ❌      |
| Illnesses — create / update     |   ✅   |     ✅     |       ❌      |
| Illnesses — delete              |   ✅   |     ❌     |       ❌      |

## API endpoints

### Auth
| Method | Path                  | Description                      |
|--------|-----------------------|----------------------------------|
| POST   | /api/auth/register    | Register a new user              |
| POST   | /api/auth/login       | Login → returns JWT + user       |
| GET    | /api/auth/me          | Get current authenticated user   |

### Doctors
| Method | Path                | Roles               |
|--------|---------------------|---------------------|
| GET    | /api/doctors        | all authenticated   |
| GET    | /api/doctors/:id    | all authenticated   |
| POST   | /api/doctors        | admin               |
| PUT    | /api/doctors/:id    | admin               |
| DELETE | /api/doctors/:id    | admin               |

### Patients
| Method | Path                 | Roles                  |
|--------|----------------------|------------------------|
| GET    | /api/patients        | admin, clinician, receptionist |
| GET    | /api/patients/:id    | admin, clinician, receptionist (returns full profile w/ doctor + illnesses) |
| POST   | /api/patients        | admin, receptionist    |
| PUT    | /api/patients/:id    | admin, clinician       |
| DELETE | /api/patients/:id    | admin                  |

### Illnesses
| Method | Path                 | Roles               |
|--------|----------------------|---------------------|
| GET    | /api/illnesses       | admin, clinician    |
| GET    | /api/illnesses/:id   | admin, clinician    |
| POST   | /api/illnesses       | admin, clinician    |
| PUT    | /api/illnesses/:id   | admin, clinician    |
| DELETE | /api/illnesses/:id   | admin               |

### Dashboard
| Method | Path                 | Description                                    |
|--------|----------------------|------------------------------------------------|
| GET    | /api/dashboard/stats | Totals + severity breakdown + recent patients |

All `/api/*` routes (except `/api/auth/*` register and login) require an `Authorization: Bearer <token>` header.

## Folder structure

```
caretrack-clinic/
├── backend/
│   ├── src/
│   │   ├── config/         # env loading, DB initialization
│   │   ├── routes/         # auth, doctors, patients, illnesses, dashboard
│   │   ├── middleware/     # auth (JWT), rbac, validate, errorHandler
│   │   ├── models/         # data access layer (User, Doctor, Patient, Illness)
│   │   ├── utils/          # logger, helpers, HttpError
│   │   ├── app.js          # Express config + route mounting
│   │   └── index.js        # entry point - starts server + migrations + seed
│   └── database/
│       ├── migrations/     # 4 SQL files run on boot
│       └── seeds/          # seed_data.js - inserts demo records on first run
└── frontend/
    └── src/
        ├── api/            # axios instance + per-resource API clients
        ├── context/        # AuthContext (token, user, RBAC helpers)
        ├── components/
        │   ├── layout/     # Sidebar, Header, Layout
        │   ├── ui/         # Button, Input, Modal, Table, Badge, SearchBar, StatCard
        │   └── forms/      # DoctorForm, PatientForm, IllnessForm
        └── pages/          # Login, Dashboard, Doctors, Patients, PatientProfile, Illnesses, NotFound
```

## Data model

- `User` — system account with `role` ∈ {admin, clinician, receptionist}
- `Doctor` — clinical staff (name, specialization, department, contact)
- `Patient` — registered patient with optional `doctor_id` (one doctor → many patients)
- `Illness` — diagnosis record with `patient_id` (one patient → many illnesses, cascade delete on patient removal)

ERD relationships:

- One **Doctor** has many **Patients** (1:N via `patients.doctor_id`)
- One **Patient** has many **Illnesses** (1:N via `illnesses.patient_id`, ON DELETE CASCADE)

## Features

- JWT authentication with role-aware UI rendering
- Full CRUD for Doctors, Patients, and Illnesses
- Patient profile page — assigned doctor card + complete illness history
- Search and filter on every list page (doctors, patients, illnesses)
- Dashboard with totals, severity breakdown, recent patients
- Role-based sidebar navigation and conditional action buttons
- Color-coded severity badges (Mild / Moderate / Severe / Critical)
- Client-side and server-side validation (including ICD code format)
- Helmet security headers, CORS, parameterized SQL queries
- Centralized error handler — consistent JSON error format
- Automatic DB migrations + seed data on first boot

## Production build

```bash
cd frontend && npm run build       # outputs to frontend/dist/
cd backend && npm start            # production-mode server
```
