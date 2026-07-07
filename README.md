# Hospital EMR Backend

Backend API for a hospital Electronic Medical Records system. Node.js + Express 5 + TypeScript + MongoDB (Mongoose).

## Patient flow

Registration (front desk) → consultation payment (cashier) → triage vitals (nurse) → consultation (doctor) → lab / radiology / pharmacy (each gated by payment at reception) → admission or discharge → billing clearance.

Every visit is an **Encounter** — the electronic version of the patient's paper file. Downstream documents (triage, consultations, lab orders, prescriptions, invoices) all reference it, and status enums enforce the payment gates (e.g. a lab order cannot reach `sample_collected` until its `paymentStatus` is `paid`).

## Architecture

Layered: `routes → controllers → services/repositories → models`.

- `src/models` — Mongoose schemas (22 collections: staff, patient, encounter, triage, consultation, labOrder/labResult, radiologyOrder, prescription/dispensing/drug, ward/bed/admission, nursingNote/medicationAdministration, dischargeSummary, invoice/payment, auditLog, token, counter)
- `src/repositories` — data access; all extend `BaseRepository<T>` and return `Result<T>` (`{ value }` or `{ err }`) instead of throwing
- `src/controllers` — request handling; auth is fully implemented, department modules are scaffolded (return 501 until implemented)
- `src/middlewares` — `authenticate` (JWT + server-side token store), `authorize(...roles)` (RBAC; admin always allowed), central `errorHandler`, multer `upload`
- `src/helpers` — response envelopes, Joi validation wrapper, pagination, hospital/invoice number generators (atomic counters)

Staff roles: `admin`, `front_desk`, `nurse`, `doctor`, `lab_scientist`, `radiologist`, `pharmacist`, `cashier`, `management`.

## Getting started

```bash
cp .env.example .env   # fill in DB_URL and ACCESS_TOKEN_SECRET
npm install
npm run dev            # http://localhost:4000
```

`GET /health` reports server + DB status (`db: 1` = connected).

## API

All module routes live under `/api` and require `Authorization: Bearer <token>` except registration/login.

| Area | Base path | Primary role |
|---|---|---|
| Auth | `/api/auth` (register, login, logout, me) | all staff |
| Patients | `/api/patients` | front_desk |
| Encounters (visits) | `/api/encounters` | front_desk |
| Triage | `/api/triage` | nurse |
| Consultations | `/api/consultations` | doctor |
| Laboratory | `/api/lab` | lab_scientist (+doctor review) |
| Radiology | `/api/radiology` | radiologist |
| Pharmacy | `/api/pharmacy` | pharmacist |
| Admissions | `/api/admissions` | doctor/nurse |
| Nursing | `/api/nursing` | nurse |
| Discharge | `/api/discharge` | doctor |
| Billing | `/api/billing` | cashier |
| Reports | `/api/reports` | management |

## Scripts

- `npm run dev` — nodemon + ts-node
- `npm run build` — compile to `dist/`
- `npm start` — run compiled build
