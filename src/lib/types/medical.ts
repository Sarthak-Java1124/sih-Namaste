// Medical data types for NAMASTE and ICD-11 TM2 integration
// Compliant with EHR Standards for India

export interface Patient {
  id: string;
  name: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  phoneNumber?: string;
  email?: string;
  address: Address;
  emergencyContact?: EmergencyContact;
  medicalRecordNumber: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phoneNumber: string;
  email?: string;
}

// NAMASTE (National AYUSH Mission for Traditional Medicine) types
export interface NamasteDiagnosis {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'Ayurveda' | 'Yoga' | 'Naturopathy' | 'Unani' | 'Siddha' | 'Homeopathy';
  severity: 'mild' | 'moderate' | 'severe';
  symptoms: string[];
  treatments: NamasteTreatment[];
  createdAt: string;
  // Additional properties to match Diagnosis interface
  type: 'primary' | 'secondary' | 'differential';
  system: 'namaste';
  confidence: 'high' | 'moderate' | 'low';
  traditionalMedicineSystem?: string;
}

export interface NamasteTreatment {
  id: string;
  name: string;
  description: string;
  category: 'medicine' | 'therapy' | 'lifestyle' | 'diet';
  dosage?: string;
  duration: string;
  instructions: string[];
  contraindications: string[];
}

// ICD-11 Traditional Medicine Module 2 (TM2) types
export interface ICD11TM2Code {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  subcategory?: string;
  traditionalMedicineSystem: 'Ayurveda' | 'Traditional Chinese Medicine' | 'Unani' | 'Siddha' | 'Homeopathy';
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  symptoms: ICD11Symptom[];
  treatments: ICD11Treatment[];
  relatedConditions: string[];
  createdAt: string;
  // Additional properties to match Diagnosis interface
  type: 'primary' | 'secondary' | 'differential';
  system: 'icd11-tm2';
  confidence: 'high' | 'moderate' | 'low';
  name: string; // Alias for title to match Diagnosis interface
}

export interface ICD11Symptom {
  id: string;
  code: string;
  name: string;
  description: string;
  severity: 'mild' | 'moderate' | 'severe';
  frequency: 'occasional' | 'frequent' | 'constant';
  duration: string;
}

export interface ICD11Treatment {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'pharmacological' | 'non-pharmacological' | 'surgical' | 'preventive';
  traditionalMedicineSystem: string;
  dosage?: string;
  duration: string;
  effectiveness: 'high' | 'moderate' | 'low';
  sideEffects: string[];
}

// EMR Integration types
export interface EMRRecord {
  id: string;
  patientId: string;
  visitDate: string;
  chiefComplaint: string;
  historyOfPresentIllness: string;
  physicalExamination: PhysicalExamination;
  diagnoses: Diagnosis[];
  treatments: Treatment[];
  prescriptions: Prescription[];
  followUpDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PhysicalExamination {
  vitalSigns: VitalSigns;
  generalAppearance: string;
  systemsExamination: SystemExamination[];
  traditionalMedicineExamination?: TraditionalMedicineExamination;
}

export interface VitalSigns {
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  oxygenSaturation?: number;
  weight?: number;
  height?: number;
  bmi?: number;
}

export interface SystemExamination {
  system: string;
  findings: string;
  normal: boolean;
}

export interface TraditionalMedicineExamination {
  pulseExamination?: {
    type: string;
    characteristics: string;
  };
  tongueExamination?: {
    color: string;
    coating: string;
    characteristics: string;
  };
  constitutionType?: string;
  doshaImbalance?: string[];
  otherFindings?: string;
}

export interface Diagnosis {
  id: string;
  type: 'primary' | 'secondary' | 'differential';
  system: 'allopathic' | 'namaste' | 'icd11-tm2';
  code: string;
  name: string;
  description: string;
  confidence: 'high' | 'moderate' | 'low';
  traditionalMedicineSystem?: string;
}

export interface Treatment {
  id: string;
  name: string;
  type: 'allopathic' | 'traditional' | 'integrated';
  system: 'namaste' | 'icd11-tm2' | 'allopathic';
  description: string;
  duration: string;
  instructions: string[];
  followUpRequired: boolean;
}

export interface Prescription {
  id: string;
  medicationName: string;
  system: 'allopathic' | 'traditional';
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string[];
  quantity: number;
  refills?: number;
}

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Search and filter types
export interface SearchFilters {
  query?: string;
  category?: string;
  system?: string;
  severity?: string;
  page?: number;
  limit?: number;
}

export interface IntegrationStatus {
  namaste: {
    connected: boolean;
    lastSync: string;
    version: string;
  };
  icd11tm2: {
    connected: boolean;
    lastSync: string;
    version: string;
  };
  emr: {
    connected: boolean;
    system: string;
    version: string;
  };
}

