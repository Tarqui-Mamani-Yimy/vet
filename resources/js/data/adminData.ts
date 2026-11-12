import { Role } from '../auth/permissions';

export interface StaffAccount {
  id: number;
  name: string;
  email: string;
  ci: string;
  role: Role;
  active: boolean;
}

export interface VaccineCatalogItem {
  id: number;
  name: string;
  laboratory: string;
  species: string;
  doses: number;
  intervalDays: number;
}

export interface MedicineCatalogItem {
  id: number;
  activeIngredient: string;
  presentation: string;
  concentration: string;
  minDose: number;
  maxDose: number;
}

export interface ServiceCatalogItem {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface AttentionReportItem {
  id: number;
  date: string;
  veterinarian: string;
  service: string;
  patient: string;
  owner: string;
  amount: number;
}

export interface VaccineReportItem {
  id: number;
  date: string;
  vaccine: string;
  species: string;
  doses: number;
}

export interface AuditLogEntry {
  id: number;
  user: string;
  date: string;
  time: string;
  module: string;
  action: string;
}

export const STAFF_ACCOUNTS: StaffAccount[] = [
  { id: 1, name: 'Lic. Andrea Rojas', email: 'andrea.rojas@vetcare.bo', ci: '4829137 LP', role: 'administrador', active: true },
  { id: 2, name: 'Dra. Sarah Jenkins', email: 'sarah.jenkins@vetcare.bo', ci: '6812045 LP', role: 'veterinario', active: true },
  { id: 3, name: 'Dr. Marco Silva', email: 'marco.silva@vetcare.bo', ci: '5297841 CB', role: 'veterinario', active: true },
  { id: 4, name: 'Laura Méndez', email: 'laura.mendez@vetcare.bo', ci: '7036182 LP', role: 'recepcionista', active: true },
];

export const VACCINE_CATALOG: VaccineCatalogItem[] = [
  { id: 1, name: 'Triple felina (FVRCP)', laboratory: 'Zoetis', species: 'Felina', doses: 2, intervalDays: 365 },
  { id: 2, name: 'Séxtuple canina', laboratory: 'MSD Animal Health', species: 'Canina', doses: 3, intervalDays: 365 },
  { id: 3, name: 'Antiparasitario interno', laboratory: 'Boehringer Ingelheim', species: 'Canina y felina', doses: 1, intervalDays: 90 },
];

export const MEDICINE_CATALOG: MedicineCatalogItem[] = [
  { id: 1, activeIngredient: 'Amoxicilina', presentation: 'Suspensión oral', concentration: '250 mg/5 ml', minDose: 10, maxDose: 20 },
  { id: 2, activeIngredient: 'Meloxicam', presentation: 'Solución oral', concentration: '1.5 mg/ml', minDose: 0.05, maxDose: 0.1 },
  { id: 3, activeIngredient: 'Metronidazol', presentation: 'Tableta', concentration: '250 mg', minDose: 10, maxDose: 15 },
];

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  { id: 1, name: 'Consulta general', description: 'Evaluación clínica y plan de atención.', price: 80 },
  { id: 2, name: 'Vacunación', description: 'Aplicación y registro de vacuna veterinaria.', price: 65 },
  { id: 3, name: 'Cirugía menor', description: 'Procedimiento ambulatorio con control clínico.', price: 350 },
  { id: 4, name: 'Desparasitación', description: 'Evaluación y administración de antiparasitario.', price: 45 },
];

export const ATTENTION_REPORT: AttentionReportItem[] = [
  { id: 1, date: '2026-10-28', veterinarian: 'Dra. Sarah Jenkins', service: 'Consulta general', patient: 'Luna', owner: 'Carolina Vargas', amount: 80 },
  { id: 2, date: '2026-10-28', veterinarian: 'Dr. Marco Silva', service: 'Vacunación', patient: 'Toby', owner: 'Luis Fernández', amount: 65 },
  { id: 3, date: '2026-10-27', veterinarian: 'Dra. Sarah Jenkins', service: 'Cirugía menor', patient: 'Milo', owner: 'Paola Ríos', amount: 350 },
  { id: 4, date: '2026-10-26', veterinarian: 'Dr. Marco Silva', service: 'Consulta general', patient: 'Nina', owner: 'Raúl Salvatierra', amount: 80 },
  { id: 5, date: '2026-10-25', veterinarian: 'Dra. Sarah Jenkins', service: 'Desparasitación', patient: 'Coco', owner: 'María Elena Quiroga', amount: 45 },
  { id: 6, date: '2026-10-24', veterinarian: 'Dr. Marco Silva', service: 'Vacunación', patient: 'Simba', owner: 'Diego Arce', amount: 65 },
];

export const VACCINE_REPORT: VaccineReportItem[] = [
  { id: 1, date: '2026-10-28', vaccine: 'Triple felina (FVRCP)', species: 'Felina', doses: 3 },
  { id: 2, date: '2026-10-27', vaccine: 'Séxtuple canina', species: 'Canina', doses: 5 },
  { id: 3, date: '2026-10-26', vaccine: 'Antiparasitario interno', species: 'Canina', doses: 4 },
  { id: 4, date: '2026-10-25', vaccine: 'Triple felina (FVRCP)', species: 'Felina', doses: 2 },
  { id: 5, date: '2026-10-23', vaccine: 'Séxtuple canina', species: 'Canina', doses: 3 },
  { id: 6, date: '2026-10-22', vaccine: 'Antiparasitario interno', species: 'Felina', doses: 2 },
];

export const AUDIT_LOG: AuditLogEntry[] = [
  { id: 1, user: 'Lic. Andrea Rojas', date: '2026-10-28', time: '09:42', module: 'Usuarios y roles', action: 'Actualizó el rol de una cuenta del personal' },
  { id: 2, user: 'Dra. Sarah Jenkins', date: '2026-10-28', time: '09:18', module: 'Historia clínica', action: 'Registró una consulta para Luna' },
  { id: 3, user: 'Laura Méndez', date: '2026-10-28', time: '08:56', module: 'Citas y atención', action: 'Registró la llegada de Toby' },
  { id: 4, user: 'Dr. Marco Silva', date: '2026-10-27', time: '17:31', module: 'Vacunación', action: 'Registró una dosis de séxtuple canina' },
  { id: 5, user: 'Lic. Andrea Rojas', date: '2026-10-27', time: '16:04', module: 'Catálogos', action: 'Actualizó la tarifa de consulta general' },
  { id: 6, user: 'Laura Méndez', date: '2026-10-27', time: '14:22', module: 'Cobros', action: 'Registró el cobro de una atención' },
  { id: 7, user: 'Dra. Sarah Jenkins', date: '2026-10-26', time: '11:10', module: 'Tratamientos', action: 'Registró un tratamiento para Milo' },
];
