# Hospital EMR — API Reference

Organized by the patient's journey through the hospital. Base URL: `http://localhost:4000`. All `/api/*` endpoints (except register/login) require `Authorization: Bearer <token>`.

Every response uses the same envelope:

```json
{ "status": "success" | "error", "message": "...", "data": { } }
```

Common error codes: `400` invalid input · `401` not logged in · `402` payment required (gate) · `403` wrong role · `404` not found · `409` conflict · `501` not implemented yet.

---

## Stage 0 — Staff & login

Staff roles: `admin`, `front_desk`, `nurse`, `doctor`, `lab_scientist`, `radiologist`, `pharmacist`, `cashier`, `management`. Admin passes every role check.

### POST `/api/auth/register` — create a staff account
```json
{
  "email": "doctor@test.com",
  "password": "Passw0rd1",
  "firstName": "Ada",
  "lastName": "Obi",
  "phone": "08010000000",
  "role": "doctor",
  "department": "General Medicine",
  "licenseNumber": "MDCN-12345"
}
```
`password` needs ≥8 chars with a lowercase, an uppercase, and a digit. `department`/`licenseNumber` optional.

**201** → `data: { id, email, firstName, lastName, role }` · **409** if email exists

### POST `/api/auth/login`
```json
{ "email": "doctor@test.com", "password": "Passw0rd1" }
```
**200** →
```json
{
  "token": "eyJhbGciOi...",
  "expiresIn": 28800,
  "expiresAt": "2026-07-10T20:00:00.000Z",
  "staff": { "id": "...", "email": "...", "firstName": "...", "lastName": "...", "role": "doctor" }
}
```

### POST `/api/auth/logout` — revokes the token server-side · **200**
### GET `/api/auth/me` — current staff profile · **200**

---

## Stage 1 — Reception: patient arrives (role: `front_desk`)

The front desk finds the patient's file, or creates one for a first visit.

### GET `/api/patients/search?q=okafor` — retrieve an existing file
Matches hospital number, first/last name, or phone. **200** → `data: [patients]`

### POST `/api/patients` — register a new patient
```json
{
  "firstName": "Chidi",
  "lastName": "Okafor",
  "dateOfBirth": "1990-03-14",
  "gender": "male",
  "phone": "08031234567",
  "address": "12 Awolowo Rd, Lagos",
  "nextOfKin": { "name": "Amaka Okafor", "relationship": "wife", "phone": "08037654321" },
  "bloodGroup": "O+",
  "genotype": "AA",
  "allergies": ["penicillin"],
  "insurance": { "hasInsurance": false }
}
```
Required: firstName, lastName, dateOfBirth, gender (`male|female|other`), phone, address. The rest optional.

**201** → the patient, including the generated `hospitalNumber` (e.g. `HN-2026-000001`)

### GET `/api/patients?page=1&limit=20` — list (front_desk, management)
**200** → `data: { items, total, page, limit, totalPages }`

### GET `/api/patients/:id` — full patient file
### PATCH `/api/patients/:id` — update demographics (any subset of the register fields)

---

## Stage 2 — Reception: open the visit (role: `front_desk`)

Opening an **encounter** is the electronic version of pulling the patient's paper file for today. It automatically creates the consultation-fee invoice the patient pays before going any further.

### POST `/api/encounters`
```json
{ "patient": "<patientId>", "consultationFee": 5000, "type": "outpatient" }
```
`type`: `outpatient` (default) | `inpatient` | `emergency` | `follow_up`

**201** →
```json
{
  "encounter": { "_id": "...", "status": "registered", "consultationPaymentStatus": "pending", "invoice": "..." },
  "invoice": { "_id": "...", "invoiceNumber": "INV-2026-000001", "totalAmount": 5000, "status": "pending" }
}
```
**409** if the patient already has an open encounter.

### GET `/api/encounters?status=registered&patient=<id>` — list/filter
### GET `/api/encounters/:id` — populated with patient + attending doctor
### PATCH `/api/encounters/:id/status` — `{ "status": "..." }` (manual override)
### POST `/api/encounters/:id/close` — end of visit

Encounter statuses: `registered → in_triage → awaiting_consultation → in_consultation → awaiting_results | admitted | discharged → closed` (or `cancelled`).

---

## Stage 3 — Cashier: payment at reception (role: `cashier`)

One billing module serves every payment in the hospital. **Fully paying an invoice automatically unlocks the service it bills** — the consultation, the lab order, or the prescription.

### POST `/api/billing/invoices/:invoiceId/payments` — take payment
```json
{ "amount": 5000, "method": "cash", "reference": "optional-receipt-no" }
```
`method`: `cash | card | transfer | pos | insurance`

**201** →
```json
{
  "payment": { "_id": "...", "amount": 5000, "method": "cash" },
  "invoice": { "invoiceNumber": "INV-2026-000001", "status": "paid", "balance": 0 }
}
```
Partial amounts allowed → invoice becomes `partially_paid` (services stay locked until `paid`). **400** if amount exceeds the balance.

### POST `/api/billing/invoices` — manual invoice (ad-hoc charges)
```json
{
  "patient": "<patientId>",
  "encounter": "<encounterId>",
  "items": [
    { "description": "Wound dressing", "category": "procedure", "quantity": 1, "unitPrice": 3000 }
  ],
  "discount": 0
}
```
`category`: `consultation | laboratory | radiology | pharmacy | admission | procedure | other`. Line amounts and totals are computed server-side.

### GET `/api/billing/invoices?encounter=<id>&status=pending` — list/filter
### GET `/api/billing/invoices/:id` — invoice + its payments
### GET `/api/billing/payments?invoice=<id>` — payment history

---

## Stage 4 — Nurse: triage / vitals (role: `nurse`)

### GET `/api/triage/queue` — who has paid and is waiting for vitals
**200** → encounters (with patient summary), oldest first.

### POST `/api/triage` — record vitals into the file
```json
{
  "encounter": "<encounterId>",
  "vitals": {
    "temperature": 38.4,
    "bloodPressureSystolic": 124,
    "bloodPressureDiastolic": 82,
    "pulseRate": 96,
    "respiratoryRate": 18,
    "oxygenSaturation": 98,
    "weight": 80,
    "height": 175
  },
  "complaints": "Fever and headache for 3 days",
  "priority": "urgent",
  "notes": "optional"
}
```
`priority`: `emergency | urgent | routine` (default). BMI is computed automatically from weight+height.

**201** → the triage record. Encounter moves to `awaiting_consultation` (the doctor's queue).
**402** if the consultation fee hasn't been paid — *"Patient should pay at the reception."*

### GET `/api/triage/encounter/:encounterId` — the triage record for a visit

---

## Stage 5 — Doctor: consultation (role: `doctor`)

### GET `/api/consultations/queue` — triaged patients waiting to be called in
**200** → encounters with patient summary incl. allergies/blood group.

### POST `/api/consultations` — start the consultation
```json
{
  "encounter": "<encounterId>",
  "presentingComplaints": "Fever and headache for 3 days",
  "historyOfPresentingIllness": "optional",
  "pastMedicalHistory": "optional",
  "examinationFindings": "Temp 38.4, mild dehydration",
  "diagnoses": [{ "description": "Suspected malaria", "type": "provisional" }],
  "plan": "optional"
}
```
**201** → consultation. Encounter moves to `in_consultation`, doctor becomes `attendingDoctor`.

### PATCH `/api/consultations/:id` — update findings / record the outcome
```json
{
  "diagnoses": [{ "description": "Malaria (confirmed)", "type": "final" }],
  "outcome": "discharged_home"
}
```
`outcome`: `discharged_home | admitted | referred | follow_up | awaiting_results` — recording it moves the encounter accordingly (e.g. `awaiting_results` while waiting on the lab; `admitted` starts the admission branch).

### GET `/api/consultations/:id` · GET `/api/consultations/encounter/:encounterId`

---

## Stage 6 — Laboratory (doctor orders · patient pays · `lab_scientist` works)

### POST `/api/lab/orders` — doctor writes the lab form (role: `doctor`)
```json
{
  "encounter": "<encounterId>",
  "tests": [
    { "testName": "Malaria parasite (MP)", "specimenType": "blood", "price": 2000 },
    { "testName": "Full blood count", "specimenType": "blood", "price": 3500 }
  ],
  "priority": "urgent",
  "clinicalNotes": "optional"
}
```
**201** → order with `status: "awaiting_payment"` and its auto-created invoice id in `invoice`. Patient takes it to the cashier (Stage 3).

### POST `/api/lab/orders/:id/collect-sample` — after payment (role: `lab_scientist`)
**200** → `status: "sample_collected"` · **402** if unpaid.

### POST `/api/lab/orders/:id/results` — enter results (role: `lab_scientist`)
```json
{
  "results": [
    { "testName": "Malaria parasite (MP)", "value": "++ positive", "flag": "high" },
    { "testName": "Full blood count", "value": "PCV 38%", "referenceRange": "40-54%", "flag": "low" }
  ],
  "comments": "optional"
}
```
`flag`: `normal | low | high | critical`. **201** → the result record (order → `result_entered`).

### POST `/api/lab/results/:id/validate` — seal the result (role: `lab_scientist`)
**200** → `doctorNotified: true`; order → `validated`. This is the "sealed envelope" handed back.

### GET `/api/lab/results/pending-review` — doctor's alert list (role: `doctor`)
### POST `/api/lab/results/:id/review` — doctor opens/reviews it (role: `doctor`)
**200** → order → `reviewed`.

### GET `/api/lab/orders?status=paid` · GET `/api/lab/orders/:id` (returns `{ order, result }`)

Lab order statuses: `awaiting_payment → paid → sample_collected → result_entered → validated → reviewed`.

---

## Stage 7 — Pharmacy (doctor prescribes · pharmacist prices · patient pays · pharmacist dispenses)

### POST `/api/pharmacy/prescriptions` — doctor prescribes (role: `doctor`)
```json
{
  "encounter": "<encounterId>",
  "items": [
    {
      "drug": "<drugId — optional, if it's in inventory>",
      "drugName": "Artemether/Lumefantrine",
      "dosage": "80/480mg",
      "route": "oral",
      "frequency": "BD",
      "duration": "3 days",
      "quantity": 6,
      "instructions": "Take with fatty food"
    }
  ]
}
```
**201** → prescription `status: "pending_review"`. No prices yet — pharmacy prices it.

### POST `/api/pharmacy/prescriptions/:id/review` — pharmacist reviews & prices (role: `pharmacist`)
```json
{ "itemPrices": [null, 50] }
```
One entry per item, in order. Use `null` for items linked to an inventory drug (its `unitPrice` is used); give a number for anything else.

**200** → `status: "awaiting_payment"` with the created `invoice` id. Patient pays at the cashier (Stage 3), gets the receipt.

### POST `/api/pharmacy/prescriptions/:id/dispense` — hand over medication (role: `pharmacist`)
```json
{ "notes": "Counselled on food interaction" }
```
**201** → dispensing record; stock is decremented for inventory-linked items.
**402** if unpaid · **409** if already dispensed or insufficient stock.

### Drug inventory (role: `pharmacist`)
- `POST /api/pharmacy/drugs` — `{ "name": "Artemether/Lumefantrine", "form": "tablet", "strength": "80/480mg", "stockQuantity": 100, "unitPrice": 350, "reorderLevel": 10 }` (`form`: tablet|capsule|syrup|injection|cream|other)
- `GET /api/pharmacy/drugs?q=artem` — search inventory
- `PATCH /api/pharmacy/drugs/:id/stock` — `{ "adjustment": 50 }` (positive restock, negative correction)

### GET `/api/pharmacy/prescriptions?status=pending_review` · GET `/api/pharmacy/prescriptions/:id`

---

## Stage 8 — End of visit

- Doctor records the outcome on the consultation (Stage 5 PATCH) → encounter becomes `discharged` / `admitted` / `awaiting_results`
- Front desk: `POST /api/encounters/:id/close` when the patient exits
- Cashier can audit the whole visit: `GET /api/billing/invoices?encounter=<id>`

---

## Not implemented yet (return 501)

Radiology (`/api/radiology/*`), Admissions & wards/beds (`/api/admissions/*`), Inpatient nursing (`/api/nursing/*`), Discharge summaries (`/api/discharge/*`), Reports (`/api/reports/*`), Insurance claims (`POST /api/billing/invoices/:id/claims`). Models and routes exist; the service logic comes in the next phase.
