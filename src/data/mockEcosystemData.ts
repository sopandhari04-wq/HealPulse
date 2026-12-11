import { DoctorQueueItem, HospitalBed, MedicineItem, PatientProfile, DeliveryOrder } from '../types';

export const mockInitialPatient: PatientProfile = {
  id: 'PT-90481',
  name: 'Rahul Sharma',
  age: 29,
  gender: 'Male',
  bloodGroup: 'O+',
  abhaId: '91-4832-1092-4810',
  emergencyContactName: 'Ananya Sharma (Spouse)',
  emergencyContactPhone: '+91 98765 43210',
  allergies: ['Penicillin', 'Dust Mites'],
  chronicConditions: ['Mild Asthma'],
  qrCodeData: 'HEALPULSE::ABHA-91483210924810::PT-90481::O-POS::EMG-9876543210',
  lastUpdated: 'Just now (Synced via ABHA)'
};

export const mockDoctorQueue: DoctorQueueItem[] = [
  {
    id: 'DQ-101',
    patientName: 'Rahul Sharma',
    age: 29,
    gender: 'Male',
    abhaId: '91-4832-1092-4810',
    symptoms: ['High Risk Chest Pain', 'Difficulty Breathing', 'Left Arm Numbness'],
    severity: 'RED',
    timeInQueue: 'Waiting 1 min',
    vitals: { spO2: 91, bp: '158/98', heartRate: 112, temp: '98.6°F' },
    aiFlag: 'CRITICAL ALERT: High probability Acute Coronary Syndrome. Auto-routed to ER Lead.'
  },
  {
    id: 'DQ-102',
    patientName: 'Priya Sundaram',
    age: 27,
    gender: 'Female',
    abhaId: '91-8830-4411-9201',
    symptoms: ['Mild Fever Intake', 'Sore Throat', 'Mild Body Ache'],
    severity: 'GREEN',
    timeInQueue: 'Waiting 3 mins',
    vitals: { spO2: 98, bp: '118/76', heartRate: 76, temp: '100.2°F' },
    aiFlag: 'NORMAL: Mild Upper Respiratory Tract / Viral Fever Intake.'
  },
  {
    id: 'DQ-103',
    patientName: 'Vikram Mehta',
    age: 58,
    gender: 'Male',
    abhaId: '91-7291-0021-3829',
    symptoms: ['Severe Abdominal Pain', 'High Fever (102°F)', 'Nausea'],
    severity: 'RED',
    timeInQueue: 'Waiting 4 mins',
    vitals: { spO2: 96, bp: '142/90', heartRate: 98, temp: '102.1°F' },
    aiFlag: 'URGENT: Rule out Acute Appendicitis / Peritonitis.'
  },
  {
    id: 'DQ-104',
    patientName: 'Rajesh Patel',
    age: 45,
    gender: 'Male',
    abhaId: '91-1029-8833-2901',
    symptoms: ['Mild Cough & Cold Intake', 'Nasal Congestion'],
    severity: 'GREEN',
    timeInQueue: 'Waiting 12 mins',
    vitals: { spO2: 99, bp: '120/80', heartRate: 72, temp: '98.4°F' },
    aiFlag: 'NORMAL: Allergic Rhinitis / Mild Rhinovirus.'
  }
];

export const mockHospitalBeds: HospitalBed[] = [
  { id: 'B-ICU-01', bedNumber: 'ICU Bed 01', department: 'ICU', status: 'occupied', assignedPatient: 'Vikram Mehta (ACS)', monitorsActive: true },
  { id: 'B-ICU-02', bedNumber: 'ICU Bed 02', department: 'ICU', status: 'available', monitorsActive: true },
  { id: 'B-ICU-03', bedNumber: 'ICU Bed 03', department: 'ICU', status: 'reserved', assignedPatient: 'Reserved via SOS #AMB-409', monitorsActive: true },
  { id: 'B-ICU-04', bedNumber: 'ICU Bed 04', department: 'ICU', status: 'available', monitorsActive: true },
  
  { id: 'B-VENT-01', bedNumber: 'Ventilator Pod A1', department: 'Ventilator', status: 'occupied', assignedPatient: 'Suresh Kumar', monitorsActive: true },
  { id: 'B-VENT-02', bedNumber: 'Ventilator Pod A2', department: 'Ventilator', status: 'available', monitorsActive: true },
  
  { id: 'B-ER-101', bedNumber: 'ER Trauma Bay 01', department: 'Emergency ER', status: 'occupied', assignedPatient: 'Emergency Triage #902', monitorsActive: true },
  { id: 'B-ER-102', bedNumber: 'ER Trauma Bay 02', department: 'Emergency ER', status: 'available', monitorsActive: true },
  { id: 'B-ER-103', bedNumber: 'ER Trauma Bay 03', department: 'Emergency ER', status: 'available', monitorsActive: true },

  { id: 'B-GEN-301', bedNumber: 'General Ward 301', department: 'General Ward', status: 'available', monitorsActive: false },
  { id: 'B-GEN-302', bedNumber: 'General Ward 302', department: 'General Ward', status: 'available', monitorsActive: false },
  { id: 'B-GEN-303', bedNumber: 'General Ward 303', department: 'General Ward', status: 'occupied', assignedPatient: 'Kavita Roy', monitorsActive: false },
];

export const mockMedicines: MedicineItem[] = [
  { id: 'MED-1', name: 'Emergency Inhaler (Salbutamol 100mcg)', dosage: '2 puffs as needed', category: 'Respiratory / Emergency', price: 180, requiresPrescription: false, inStock: true, estDeliveryMins: 11 },
  { id: 'MED-2', name: 'Amoxicillin + Clavulanic Acid 625mg', dosage: '1 tablet 12 hourly', category: 'Antibiotics', price: 340, requiresPrescription: true, inStock: true, estDeliveryMins: 14 },
  { id: 'MED-3', name: 'Paracetamol 650mg Fast-Release', dosage: '1 tablet as needed', category: 'Analgesic / Antipyretic', price: 45, requiresPrescription: false, inStock: true, estDeliveryMins: 10 },
  { id: 'MED-4', name: 'Atorvastatin 20mg (Cardiac Shield)', dosage: '1 tablet at bedtime', category: 'Cardiovascular', price: 220, requiresPrescription: true, inStock: true, estDeliveryMins: 15 },
  { id: 'MED-5', name: 'ORS Electrolyte Hydration Pack', dosage: 'Dissolve in 1L water', category: 'First Aid / Hydration', price: 30, requiresPrescription: false, inStock: true, estDeliveryMins: 9 },
  { id: 'MED-6', name: 'Digital Fingertip Pulse Oximeter', dosage: 'Medical Device', category: 'Diagnostic Gear', price: 1250, requiresPrescription: false, inStock: true, estDeliveryMins: 13 }
];

export const mockDeliveryOrders: DeliveryOrder[] = [
  {
    id: 'ORD-9921',
    patientName: 'Ananya Sharma',
    deliveryAddress: 'Flat 402, Sunrise Towers, HSR Layout Sector 1',
    items: ['Emergency Inhaler Salbutamol', 'ORS Electrolyte Pack'],
    status: 'Out for Express Dispatch',
    etaMinutes: 11,
    riderName: 'Vikram Singh (Rider #82)',
    riderPhone: '+91 98111 22334',
    temperatureControlled: true
  },
  {
    id: 'ORD-9922',
    patientName: 'Karan Mehra',
    deliveryAddress: 'Villa 12, Green Glen Layout, Bellandur',
    items: ['Amoxicillin 625mg', 'Paracetamol 650mg'],
    status: 'Packed',
    etaMinutes: 14,
    riderName: 'Rohan Das (Rider #19)',
    riderPhone: '+91 98222 33445',
    temperatureControlled: false
  }
];

export const mockStatistics = [
  { label: 'Emergency Response Time', value: '< 174s', description: 'Average SOS ambulance dispatch time', icon: 'Zap' },
  { label: 'AI Triage Safety Accuracy', value: '99.8%', description: 'Validated by Doctor-in-the-loop clinical protocols', icon: 'ShieldCheck' },
  { label: 'Hyperlocal Medicine Delivery', value: '11.4 Mins', description: 'Average cold-chain pharmacy dispatch', icon: 'Truck' },
  { label: 'Hospital Partner Network', value: '420+ Hospitals', description: 'Real-time ABHA & bed tracker integrated', icon: 'Building2' }
];
