export type UserRole = 'patient' | 'doctor' | 'hospital' | 'pharmacy';

export type SeverityLevel = 'RED' | 'YELLOW' | 'GREEN';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  age?: number;
  gender?: string;
  blood_group?: string;
  phone?: string;
  preferred_language?: string;
  abha_id?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
}

export interface PillReminder {
  id: string;
  user_id?: string;
  medicine: string;
  dosage: string;
  scheduled_time: string;
  status: 'upcoming' | 'pending' | 'taken' | 'missed';
  taken_at?: string;
  created_at?: string;
}

export interface MedicalRecord {
  id: string;
  user_id: string;
  record_type: 'prescription' | 'lab_report' | 'consultation_note';
  title: string;
  content?: string;
  file_path?: string;
  created_at: string;
}

export interface SavedTriageReport {
  id: string;
  symptoms: string[];
  duration: string;
  pain_level: number;
  severity: SeverityLevel;
  urgency_title: string;
  recommended_action: string;
  possible_conditions: string[];
  recommended_specialist: string;
  vital_alerts: string[];
  clinical_notes: string;
  source: string;
  created_at: string;
}

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone?: string;
  preferredLanguage?: string;
  bloodGroup: string;
  abhaId: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  allergies: string[];
  chronicConditions: string[];
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  qrCodeData: string;
  lastUpdated: string;
}

export interface TriageResult {
  severity: SeverityLevel;
  urgencyTitle: string;
  recommendedAction: string;
  possibleConditions: string[];
  recommendedSpecialist: string;
  vitalAlerts: string[];
  clinicalNotes: string;
  emergencyDispatchSuggested: boolean;
}

export interface DoctorQueueItem {
  id: string;
  patientName: string;
  age: number;
  gender: string;
  abhaId: string;
  symptoms: string[];
  severity: SeverityLevel;
  timeInQueue: string;
  vitals: {
    spO2: number;
    bp: string;
    heartRate: number;
    temp: string;
  };
  aiFlag?: string;
  status?: 'Upcoming' | 'In Progress' | 'Completed';
}

export interface HospitalBed {
  id: string;
  bedNumber: string;
  department: 'ICU' | 'Ventilator' | 'Emergency ER' | 'General Ward' | 'Pediatric ICU';
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedPatient?: string;
  monitorsActive: boolean;
}

export interface MedicineItem {
  id: string;
  name: string;
  dosage: string;
  category: string;
  price: number;
  requiresPrescription: boolean;
  inStock: boolean;
  estDeliveryMins: number;
}

export interface Prescription {
  id: string;
  patientName: string;
  abhaId: string;
  doctorName: string;
  doctorRegistrationNo: string;
  date: string;
  medicines: {
    name: string;
    dosage: string;
    frequency: string;
    durationDays: number;
  }[];
  notes: string;
  signatureVerified: boolean;
}

export interface DeliveryOrder {
  id: string;
  patientName: string;
  deliveryAddress: string;
  items: string[];
  status: 'Received' | 'Packed' | 'Out for Express Dispatch' | 'Delivered';
  etaMinutes: number;
  riderName: string;
  riderPhone: string;
  temperatureControlled: boolean;
}

export interface PartnerForm {
  organization: string;
  category: 'Hospital' | 'Doctor Network' | 'Pharmacy' | 'Insurer / Enterprise';
  contactPerson: string;
  email: string;
  phone: string;
  notes: string;
}
