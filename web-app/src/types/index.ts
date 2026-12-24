export type UserRole = 'patient' | 'doctor';

export type SeverityLevel = 'mild' | 'moderate' | 'severe';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  email: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  email: string;
  role: UserRole;
}

export interface RegisterPayload {
  email: string;
  full_name: string;
  role: UserRole;
  password: string;
}

export interface ResetPasswordPayload {
  email: string;
  new_password: string;
}

export interface SkinScan {
  id: number;
  image_url: string | null;
  disease_name: string | null;
  description: string | null;
  symptoms: string | null;
  treatments: string | null;
  confidence: number | null;
  status: string;
  created_at: string;
}

export interface SaveScanResponse {
  scan_id: number;
  image: string;
  disease_name: string | null;
  confidence: number;
}

export interface PatientProfile {
  full_name: string;
  email: string;
  phone: string | null;
  age: number | null;
  gender: string | null;
  medical_history: string | null;
  profile_image: string | null;
}

export interface DoctorProfile {
  full_name: string;
  email: string;
  phone: string | null;
  profile_image: string | null;
}

export interface DoctorSummary {
  id: number;
  full_name: string;
  email: string;
}

export interface CreateConsultationPayload {
  doctor: number;
  scan: number;
  consultation_type: 'chat';
  date: string;
  time: string;
  body_area: string;
  symptoms: string;
  severity: SeverityLevel;
}

export interface ConsultationHistoryItem {
  id: number;
  doctor_name: string;
  consultation_type: string;
  date: string;
  status: 'Completed' | 'Pending';
}

export interface DoctorDashboardStats {
  total_patients: number;
  pending_cases: number;
  completed_today: number;
}

export interface DoctorPatientCase {
  id: number;
  patient_name: string;
  patient_age: number | null;
  patient_image: string | null;
  symptoms: string;
  severity: string;
  created_at: string;
}

export interface CaseDetail {
  patient_name: string;
  patient_age: number | null;
  patient_gender: string | null;
  body_area: string;
  scan_image: string | null;
  disease_name: string | null;
  symptoms: string | null;
  treatments: string | null;
  confidence: number | null;
  diagnosis: string | null;
  severity: string;
  treatment_plan: string | null;
  doctor_notes: string | null;
  // Additional fields returned by patient_case_detail
  doctor_name?: string;
  date?: string;
  time?: string;
}

export interface DoctorCaseUpdatePayload {
  diagnosis?: string;
  severity?: SeverityLevel;
  treatment_plan?: string;
  doctor_notes?: string;
}
