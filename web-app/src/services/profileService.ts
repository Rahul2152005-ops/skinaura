import { apiClient } from './api';
import type { DoctorProfile, PatientProfile } from '../types';

export const profileService = {
  async getPatientProfile(): Promise<PatientProfile> {
    const { data } = await apiClient.get<PatientProfile>('/patient/profile/');
    return data;
  },

  async updatePatientProfile(formData: FormData): Promise<PatientProfile> {
    const { data } = await apiClient.put<PatientProfile>('/patient/profile/', formData);
    return data;
  },

  async getDoctorProfile(): Promise<DoctorProfile> {
    const { data } = await apiClient.get<DoctorProfile>('/doctor/profile/');
    return data;
  },

  async updateDoctorProfile(formData: FormData): Promise<DoctorProfile> {
    const { data } = await apiClient.put<DoctorProfile>('/doctor/profile/', formData);
    return data;
  },
};
