import { apiClient } from './api';
import type {
  CaseDetail,
  DoctorCaseUpdatePayload,
  DoctorDashboardStats,
  DoctorPatientCase,
} from '../types';

export const doctorService = {
  async getDashboardStats(): Promise<DoctorDashboardStats> {
    const { data } = await apiClient.get<DoctorDashboardStats>('/doctor/dashboard/stats/');
    return data;
  },

  async getPatientCases(): Promise<DoctorPatientCase[]> {
    const { data } = await apiClient.get<DoctorPatientCase[]>('/doctor/patient-cases/');
    return data;
  },

  async getCaseDetail(caseId: number): Promise<CaseDetail> {
    const { data } = await apiClient.get<CaseDetail>(`/doctor/case/${caseId}/`);
    return data;
  },

  async updateCase(caseId: number, payload: DoctorCaseUpdatePayload): Promise<CaseDetail> {
    const { data } = await apiClient.put<CaseDetail>(`/doctor/case/${caseId}/`, payload);
    return data;
  },
};
