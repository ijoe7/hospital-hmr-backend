# Changelog

All notable changes to this project will be documented in this file.

## [0.3.1] - 2026-07-11
---
### Added
- Added `POST /api/billing/invoices/:id/waive` — permanently forgives an outstanding invoice balance. Restricted to `management`/`admin`, requires a `reason` (min 5 chars), and writes an `invoice.waive` entry to the audit log (staff, reason, invoice number, amount waived, IP).
- Added emergency treat-first support: encounters with `type: "emergency"` bypass every payment gate (triage, consultation, lab sample collection, pharmacy dispensing) per the National Health Act's prohibition on refusing emergency care for non-payment.
- Added billing-clearance gate on `POST /api/encounters/:id/close` — refuses to close a visit with unpaid invoices, returning the count and outstanding balance.
- Added `billingService.unpaidForEncounter()` and `billingService.waiveInvoice()`.

### Changed
- Changed `PATCH /api/encounters/:id/status` to `admin`-only (was `front_desk`/`nurse`/`doctor`) — statuses already move automatically via triage/consultation/close, so this is now a pure correction tool.
- Changed `encounterService.updateStatus()` to validate corrections instead of writing any value unchecked: rejects edits to closed/cancelled encounters (409), rejects setting `closed` directly (400 — use the close endpoint), and rejects moving a non-emergency encounter past registration while its consultation fee is unpaid (402).
- Changed `billingService`'s payment-propagation logic (`propagateInvoicePaid` → `propagateInvoiceSettled`) to handle both `paid` and `waived` outcomes through one path, and to avoid regressing a lab order's status if it already progressed past payment (covers the emergency case where a sample is collected before the invoice is settled).
- Changed lab sample collection and pharmacy dispensing to allow proceeding on emergency encounters even while `paymentStatus` is `pending`.

### Docs
- Added `docs/HOW-IT-WORKS.md` — a non-technical walkthrough of the whole system (roles, the Patient/Encounter/Invoice model, a full narrated patient journey, emergency and waiver rules, every status/enum explained in plain English, and current build status).
- Added `docs/Hospital-EMR-How-It-Works.docx` — Word conversion of the above.
- Updated `docs/API.md` and `docs/Hospital-EMR.postman_collection.json` for the waive endpoint, the admin-only/validated status override, and the emergency bypass behavior.

---

## [0.3.0] - 2026-07-10
---
### Added
- Added centralized HTTP status codes via `src/helpers/httpStatus.utils.ts` (`httpStatus.ok`, `.created`, `.badRequest`, `.paymentRequired`, etc.).

### Changed
- Changed every hardcoded status number across controllers, middlewares, helpers, and services to use the new `httpStatus` constants. No behavior change.

### Docs
- Added `docs/API.md` — full endpoint reference organized by patient-journey stage, with request/response payloads.
- Added `docs/Hospital-EMR.postman_collection.json` — importable Postman collection with folders per stage, auto-saving tokens/ids via test scripts.

---

## [0.2.0] - 2026-07-10
---
### Added
- Added the full walk-in patient flow end to end: patient registration with generated hospital numbers, opening an encounter (auto-creates the consultation invoice), billing (invoices/payments with server-computed amounts, paid-invoice propagation), triage (payment-gated vitals + BMI), consultations (queue, outcome-driven encounter status), laboratory (order → auto-invoice → payment gate → sample → result entry → validation → doctor review), and pharmacy (prescribe → pharmacist review/pricing → payment gate → dispense with atomic stock decrement).
- Added `src/helpers/http.helpers.ts` (`AppError`, `sendResult`) as the shared controller/service response pattern.

### Architecture
- Established the layering convention going forward: controllers validate and respond only; all business logic and status transitions live in services; repositories stay dumb persistence. `billingService` is the one cross-department service other services call into.

---

## [0.1.0] - 2026-07-07
---
### Added
- Added initial project scaffold: Express 5 + TypeScript + Mongoose 9, modeled on phoenix-nest-backend's patterns (Result<T> monad, Joi `ValidationHelper`, `MongoErrorHandler`, repository singletons, typed env config).
- Added JWT authentication with server-side token revocation (`Token` collection) and role-based `authorize(...roles)` middleware (`admin` always allowed).
- Added all 22 Mongoose models covering the full patient journey: staff, patient, encounter, triage, consultation, lab order/result, radiology order, prescription/dispensing/drug, ward/bed/admission, nursing note/medication administration, discharge summary, invoice/payment, audit log, token, counter.
- Added a generic `BaseRepository<T>`, a shared pagination helper, and atomic hospital-number/invoice-number generation via the `Counter` model.
- Added a central Express error handler and 404 handler.
- Added department route/controller stubs (patients aside) returning `501 Not Implemented` pending each phase of work.
