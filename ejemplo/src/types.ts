export interface Pet {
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
