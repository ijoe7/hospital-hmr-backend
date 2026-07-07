export enum StaffRole {
  ADMIN = 'admin',
  FRONT_DESK = 'front_desk',
  NURSE = 'nurse',
  DOCTOR = 'doctor',
  LAB_SCIENTIST = 'lab_scientist',
  RADIOLOGIST = 'radiologist',
  PHARMACIST = 'pharmacist',
  CASHIER = 'cashier',
  MANAGEMENT = 'management'
}

export enum EncounterType {
  OUTPATIENT = 'outpatient',
  INPATIENT = 'inpatient',
  EMERGENCY = 'emergency',
  FOLLOW_UP = 'follow_up'
}

export enum EncounterStatus {
  REGISTERED = 'registered',
  IN_TRIAGE = 'in_triage',
  AWAITING_CONSULTATION = 'awaiting_consultation',
  IN_CONSULTATION = 'in_consultation',
  AWAITING_RESULTS = 'awaiting_results',
  ADMITTED = 'admitted',
  DISCHARGED = 'discharged',
  CLOSED = 'closed',
  CANCELLED = 'cancelled'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  WAIVED = 'waived'
}

export enum TriagePriority {
  EMERGENCY = 'emergency',
  URGENT = 'urgent',
  ROUTINE = 'routine'
}

export enum ConsultationOutcome {
  DISCHARGED_HOME = 'discharged_home',
  ADMITTED = 'admitted',
  REFERRED = 'referred',
  FOLLOW_UP = 'follow_up',
  AWAITING_RESULTS = 'awaiting_results'
}

export enum LabOrderStatus {
  ORDERED = 'ordered',
  AWAITING_PAYMENT = 'awaiting_payment',
  PAID = 'paid',
  SAMPLE_COLLECTED = 'sample_collected',
  IN_PROGRESS = 'in_progress',
  RESULT_ENTERED = 'result_entered',
  VALIDATED = 'validated',
  REVIEWED = 'reviewed',
  CANCELLED = 'cancelled'
}

export enum OrderPriority {
  ROUTINE = 'routine',
  URGENT = 'urgent',
  STAT = 'stat'
}

export enum ResultFlag {
  NORMAL = 'normal',
  LOW = 'low',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum RadiologyStudyType {
  XRAY = 'xray',
  ULTRASOUND = 'ultrasound',
  CT = 'ct',
  MRI = 'mri',
  ECHO = 'echo',
  OTHER = 'other'
}

export enum RadiologyOrderStatus {
  REQUESTED = 'requested',
  AWAITING_PAYMENT = 'awaiting_payment',
  SCHEDULED = 'scheduled',
  IMAGING_DONE = 'imaging_done',
  REPORT_READY = 'report_ready',
  REVIEWED = 'reviewed',
  CANCELLED = 'cancelled'
}

export enum MedicationRoute {
  ORAL = 'oral',
  IV = 'iv',
  IM = 'im',
  SC = 'sc',
  TOPICAL = 'topical',
  OTHER = 'other'
}

export enum PrescriptionStatus {
  PENDING_REVIEW = 'pending_review',
  REVIEWED = 'reviewed',
  AWAITING_PAYMENT = 'awaiting_payment',
  PARTIALLY_DISPENSED = 'partially_dispensed',
  DISPENSED = 'dispensed',
  CANCELLED = 'cancelled'
}

export enum DrugForm {
  TABLET = 'tablet',
  CAPSULE = 'capsule',
  SYRUP = 'syrup',
  INJECTION = 'injection',
  CREAM = 'cream',
  OTHER = 'other'
}

export enum WardType {
  MALE = 'male',
  FEMALE = 'female',
  PEDIATRIC = 'pediatric',
  MATERNITY = 'maternity',
  ICU = 'icu',
  PRIVATE = 'private',
  GENERAL = 'general'
}

export enum BedStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  MAINTENANCE = 'maintenance'
}

export enum AdmissionStatus {
  ADMITTED = 'admitted',
  TRANSFERRED = 'transferred',
  DISCHARGED = 'discharged'
}

export enum NursingNoteType {
  NURSING_NOTE = 'nursing_note',
  VITAL_SIGNS = 'vital_signs',
  FLUID_BALANCE = 'fluid_balance',
  PROGRESS_NOTE = 'progress_note'
}

export enum MedicationAdministrationStatus {
  GIVEN = 'given',
  REFUSED = 'refused',
  OMITTED = 'omitted',
  HELD = 'held'
}

export enum InvoiceItemCategory {
  CONSULTATION = 'consultation',
  LABORATORY = 'laboratory',
  RADIOLOGY = 'radiology',
  PHARMACY = 'pharmacy',
  ADMISSION = 'admission',
  PROCEDURE = 'procedure',
  OTHER = 'other'
}

export enum InvoiceStatus {
  PENDING = 'pending',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  WAIVED = 'waived',
  CANCELLED = 'cancelled'
}

export enum PayerType {
  SELF = 'self',
  INSURANCE = 'insurance',
  HMO = 'hmo'
}

export enum ClaimStatus {
  NOT_SUBMITTED = 'not_submitted',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PAID = 'paid'
}

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  POS = 'pos',
  INSURANCE = 'insurance'
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other'
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-'
}
