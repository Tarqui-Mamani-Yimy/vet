export type UserRole = 'administrador' | 'veterinario' | 'recepcionista';

export interface AuthUser {
  id: number;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  role_label: string;
  must_change_password: boolean;
}

export interface SharedProps {
  auth: {
    user: AuthUser | null;
  };
  flash: {
    success: string | null;
    error: string | null;
    existing_owner_id: number | null;
  };
  clinic?: ClinicSettings;
  header?: HeaderData | null;
}

export interface HeaderAlert {
  key: string;
  label: string;
  count: number;
  href: string;
}

export interface HeaderData {
  clinic_name: string;
  today: string;
  alerts: HeaderAlert[];
}

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = SharedProps & T;

export interface Option {
  value: string;
  label: string;
}

export interface Owner {
  id: number;
  ci: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  address: string;
  email: string;
  pets_count: number;
}

export interface Pet {
  id: number;
  owner_id: number;
  name: string;
  species: string;
  species_label: string;
  breed: string;
  sex: string;
  sex_label: string;
  birth_date: string | null;
  age_label: string;
  color: string;
  distinguishing_marks: string;
  is_sterilized: boolean;
  status: string;
  status_label: string;
  status_reason: string | null;
  status_date: string | null;
  current_weight?: number | null;
  photos?: PetPhoto[];
  primary_photo_url?: string | null;
}

export interface PetPhoto {
  id: number;
  url: string;
  is_primary: boolean;
  width: number;
  height: number;
}

export interface ClinicalPet {
  id: string;
  name: string;
  species: 'Canino' | 'Felino' | 'Exótico';
  breed: string;
  gender: 'Macho' | 'Hembra';
  neutered: boolean;
  age: string;
  birthDate?: string;
  weight: number; // in kg
  chipId: string;
  bloodType?: string;
  photoUrl: string;
  status: 'Activo' | 'En Observación' | 'Hospitalizado' | 'Alta';
  criticalAllergy?: {
    level: string;
    substance: string;
    warningText: string;
    contraindicated: string[];
    historyText?: string;
  };
  tutor: {
    name: string;
    type: string;
    phone: string;
    email: string;
  };
  vaccinationStatusText: string;
  vaccinationSubtext: string;
  vaccinationCoverage: number; // e.g. 85
  lastVisit: {
    date: string;
    reason: string;
  };
  nextAppointment?: {
    date: string;
    urgent?: boolean;
    reason?: string;
  };
  activeTreatment?: string;
  hasMedicalAlert?: boolean;
}

export interface VaccineRecord {
  id: string;
  name: string;
  diseases: string;
  appliedDate: string;
  lotNumber: string;
  manufacturer: string;
  nextBoosterDate: string;
  nextBoosterCountdown: string;
  status: 'Completada' | 'Al día' | 'Próxima fecha' | 'Vencida';
}

export interface ParasiteTreatment {
  type: 'Externa (Garrapatas / Pulgas)' | 'Interna (Nematodos / Cestodos)';
  productName: string;
  activeIngredients: string;
  lastDoseDate: string;
  nextRenewalDate: string;
  countdownDays: number;
  status: 'Activa' | 'Pendiente';
}

export interface ClinicalEvolution {
  id: string;
  dateTime: string;
  type: string;
  doctorName: string;
  doctorLicense: string;
  doctorSpecialty?: string;
  vitals: {
    temperature: number; // °C
    heartRate: number; // bpm
    respiratoryRate?: number; // rpm
    weight?: number; // kg
  };
  anamnesis: string;
  examination: string;
  diagnosis: string;
  therapeuticPlan: string;
  attachments?: {
    name: string;
    size: string;
    format: string;
    type: 'image' | 'pdf';
    previewUrl?: string;
  }[];
}

export interface Appointment {
  id: number;
  pet: {
    id: number;
    name: string;
    species_label: string;
    status: string;
  };
  owner: {
    id: number;
    full_name: string;
    phone: string;
  };
  vet: {
    id: number;
    name: string;
  };
  scheduled_date: string;
  scheduled_time: string;
  reason: string;
  status: string;
  status_label: string;
  arrived_at: string | null;
  is_walk_in: boolean;
  cancellation_reason: string | null;
}

export interface LegacyAppointment {
  id: string;
  time: string;
  petId: string;
  petName: string;
  petSpecies: string;
  petBreed: string;
  petPhotoUrl: string;
  tutorName: string;
  tutorPhone: string;
  reason: string;
  doctorName: string;
  room: string;
  status: 'En Espera' | 'En Consulta' | 'Completado' | 'Cancelado';
}

export interface PharmacyItem {
  id: string;
  code: string;
  name: string;
  category: 'Biológico / Vacuna' | 'Antiparasitario' | 'Antiinflamatorio / Analgésico' | 'Antibiótico' | 'Insumo Médico';
  stock: number;
  minStock: number;
  unit: string;
  lot: string;
  expiration: string;
  price: number;
  status: 'Normal' | 'Crítico' | 'Próximo a Vencer';
  location: string;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  clientName: string;
  petName: string;
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  total: number;
  paymentMethod: 'Tarjeta' | 'Efectivo' | 'Transferencia' | 'Seguro';
  status: 'Cobrado' | 'Pendiente';
}

export interface ConsultationVet {
  id: number;
  name: string;
}

export interface Note {
  id: number;
  type: 'evolucion' | 'aclaratoria';
  type_label: string;
  body: string;
  vet: ConsultationVet;
  created_at: string;
  treatment_id: number | null;
  treatment_label: string | null;
}

export interface BackgroundEntry {
  id: number;
  type: 'alergia' | 'enfermedad_cronica' | 'antecedente';
  type_label: string;
  description: string;
  vet: ConsultationVet;
  created_at: string;
}

export interface Attachment {
  id: number;
  consultation_id: number;
  study_type: 'laboratorio' | 'radiografia' | 'ecografia' | 'otro';
  study_type_label: string;
  original_name: string;
  mime_type: string;
  size: number;
  vet: ConsultationVet;
  created_at: string;
  url: string;
}

export interface ConsultationServiceItem {
  service_id: number;
  name: string;
  price: string;
  quantity: number;
}

export interface ServiceOption {
  id: number;
  name: string;
  price: string;
}

export interface Consultation {
  id: number;
  pet_id: number;
  appointment_id: number | null;
  vet: ConsultationVet;
  status: 'abierta' | 'cerrada';
  status_label: string;
  reason: string;
  anamnesis: string;
  weight: number;
  temperature: number;
  heart_rate: number | null;
  respiratory_rate: number | null;
  physical_exam: string;
  diagnosis: string | null;
  diagnosis_type: 'presuntivo' | 'definitivo' | null;
  diagnosis_type_label: string | null;
  created_at: string;
  closed_at: string | null;
  can_edit: boolean;
  notes: Note[];
  attachments: Attachment[];
  treatments?: Treatment[];
  services?: ConsultationServiceItem[];
}

export interface Medication {
  id: number;
  active_ingredient: string;
  commercial_name: string | null;
  presentation: string;
  concentration: number;
  concentration_unit: 'mg_ml' | 'mg_unidad';
  concentration_unit_label: string;
  dose_min_mg_kg: number;
  dose_max_mg_kg: number;
  is_active: boolean;
}

export interface Treatment {
  id: number;
  consultation_id: number;
  medication_id: number | null;
  medication_name: string;
  active_ingredient: string | null;
  dose_mg: number;
  dose_volume: number | null;
  dose_volume_unit: 'ml' | 'unidad' | null;
  route: string;
  route_label: string;
  frequency: string;
  duration_days: number;
  instructions: string | null;
  is_manual: boolean;
  allergy_confirmed: boolean;
  vet: ConsultationVet;
  created_at: string;
  prescription_url: string;
}

export interface DoseCalculationResult {
  weight: number | null;
  min_mg: number | null;
  max_mg: number | null;
  min_volume: number | null;
  max_volume: number | null;
  volume_unit: 'ml' | 'unidad' | null;
  message: string | null;
  allergy: {
    matched: boolean;
    allergies: string[];
  };
}

export interface ClinicInfo {
  name: string;
  nit: string;
  address: string;
  phone: string;
  logo_url?: string | null;
}

export interface PrescriptionItem {
  id: number;
  medication_name: string;
  dose_mg: number;
  frequency: string;
  duration_days: number;
  vet: ConsultationVet;
  created_at: string;
  prescription_url: string;
}

export interface RecentPet {
  id: number;
  name: string;
  species_label: string;
  owner: {
    id: number;
    full_name: string;
  };
  last_consultation_at: string | null;
}

export interface WeightPoint {
  date: string;
  weight: number;
  variation: number | null;
}

export type ProductType = 'vacuna' | 'antiparasitario';
export type VaccineAlertStatus = 'vencida' | 'proxima';

export interface Vaccine {
  id: number;
  name: string;
  laboratory: string;
  product_type: 'vacuna' | 'antiparasitario';
  product_type_label: string;
  species: string[];
  species_labels: string[];
  doses_count: number;
  interval_days: number | null;
  requires_booster: boolean;
  is_active: boolean;
}

export interface VaccineApplication {
  id: number;
  vaccine: {
    id: number;
    name: string;
    product_type: 'vacuna' | 'antiparasitario';
    product_type_label: string;
  };
  consultation_id: number | null;
  lot_number: string;
  applied_at: string;
  dose_number: number;
  next_dose_date: string | null;
  scheme_complete: boolean;
  notes: string | null;
  vet: ConsultationVet;
  created_at: string;
  certificate_url: string;
}

export interface VaccineAlert {
  vaccine_id: number;
  vaccine_name: string;
  next_dose_date: string;
  status: 'vencida' | 'proxima';
  status_label: string;
  days: number;
}

export interface NextDoseResult {
  dose_number: number;
  next_dose_date: string | null;
  scheme_complete: boolean;
  requires_manual_date: boolean;
  message: string | null;
}

export interface PendingVaccineItem {
  pet: {
    id: number;
    name: string;
    species_label: string;
  };
  owner: {
    id: number;
    full_name: string;
    phone: string;
    email: string;
  };
  vaccine_name: string;
  next_dose_date: string;
  status: 'vencida' | 'proxima';
  status_label: string;
  days: number;
  reminder_sent_at?: string | null;
}

// Phase 6 - Services, Clinic Data, Cashier, Charges, Exchange Rate

export interface Service {
  id: number;
  name: string;
  description: string | null;
  price: string;
  is_active: boolean;
}

export interface ClinicSettings {
  name: string;
  nit: string;
  address: string;
  phone: string;
  logo_url?: string | null;
}

export interface TotalByMethod {
  method: string;
  label: string;
  total: string;
}

export type CurrencyCode = 'BOB' | 'USD';

export interface CashCountRow {
  denomination: string;
  quantity: number;
  subtotal: string;
}

export interface CashCurrencySummary {
  currency: CurrencyCode;
  label: string;
  symbol: string;
  opening: string;
  expected: string;
  counted: string | null;
  difference: string | null;
  opening_counts: CashCountRow[];
  closing_counts: CashCountRow[];
}

export interface CurrencyDenominationOption {
  currency: CurrencyCode;
  label: string;
  symbol: string;
  values: string[];
}

export interface CashSession {
  id: number;
  status: 'abierta' | 'cerrada';
  status_label: string;
  opened_at: string;
  closed_at: string | null;
  opening_amount: string;
  receptionist: {
    id: number;
    name: string;
  };
  totals_by_method: TotalByMethod[];
  cash_payments_total: string;
  expected_cash: string;
  counted_cash: string | null;
  difference: string | null;
  justification: string | null;
  currencies: CashCurrencySummary[];
}

export interface ChargeItem {
  service_id: number;
  service_name: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface ChargePayment {
  id: number;
  method: string;
  method_label: string;
  amount: string;
  cash_received?: string | null;
  change?: string | null;
  paid_at: string;
  receptionist: {
    id: number;
    name: string;
  };
}

export interface Charge {
  id: number;
  consultation_id: number;
  pet: {
    id: number;
    name: string;
  };
  owner: {
    id: number;
    full_name: string;
    email?: string;
  };
  items: ChargeItem[];
  subtotal: string;
  discount_amount: string | null;
  discount_reason: string | null;
  discount_authorized_by: {
    id: number;
    name: string;
  } | null;
  total: string;
  paid_total: string;
  balance: string;
  payment_status: 'pendiente' | 'pago_parcial' | 'pagada';
  payment_status_label: string;
  payments: ChargePayment[];
  created_at: string;
  receipt_url: string;
}

export interface PendingAttention {
  consultation_id: number;
  closed_at: string;
  pet: {
    id: number;
    name: string;
    species_label: string;
  };
  owner: {
    id: number;
    full_name: string;
  };
  vet: {
    id: number;
    name: string;
  };
  payment_status: 'pendiente' | 'pago_parcial' | 'pagada';
  payment_status_label: string;
  charge_id: number | null;
  balance: string | null;
  services?: ConsultationServiceItem[];
}

export interface ExchangeRate {
  buy_average: string | number;
  sell_average: string | number;
  rate: string | number;
  fetched_at: string;
  variation: string | number | null;
  variation_percent: string | number | null;
  previous_rate: string | number | null;
}

export interface ExchangeRateHistoryPoint {
  fetched_at: string;
  rate: string | number;
}

// Phase 7 - Reports, Dashboard and Export

export interface DashboardAppointments {
  total: number;
  by_status: {
    status: string;
    label: string;
    count: number;
  }[];
}

export interface DashboardAttentions {
  total: number;
  closed: number;
}

export interface DashboardPendingVaccineItem {
  pet: {
    id: number;
    name: string;
  };
  owner: {
    full_name: string;
    phone: string;
  };
  vaccine_name: string;
  next_dose_date: string;
  status_label: string;
}

export interface DashboardPendingVaccines {
  overdue: number;
  due_today: number;
  items: DashboardPendingVaccineItem[];
}

export interface DashboardCash {
  charged_total: string;
  open_sessions: number;
}

export type ReportType = 'atenciones' | 'servicios' | 'vacunacion';

export interface ReportColumn {
  key: string;
  label: string;
}

export interface ReportTotal {
  label: string;
  value: string | number;
}

export interface ReportGroupRow {
  label: string;
  count: number;
}

export interface ReportGroup {
  label: string;
  rows: ReportGroupRow[];
}

export interface ReportData {
  columns: ReportColumn[];
  rows: Record<string, string | number | null>[];
  totals: ReportTotal[];
  groups?: ReportGroup[];
}

export interface ReportFilters {
  from?: string;
  to?: string;
  vet_id?: string | number;
  species?: string;
  service_id?: string | number;
  product_type?: string;
}

declare global {
  function route(name?: string, params?: any): string;
}


