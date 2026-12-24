import { apiClient } from './api';
import type {
  CaseDetail,
  ConsultationHistoryItem,
  CreateConsultationPayload,
  DoctorSummary,
} from '../types';

export const consultationService = {
  async listDoctors(): Promise<DoctorSummary[]> {
    const { data } = await apiClient.get<DoctorSummary[]>('/doctors/');
    return data;
  },

  async createConsultation(payload: CreateConsultationPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/consultation/create/', payload);
    return data;
  },

  async getHistory(): Promise<ConsultationHistoryItem[]> {
    const { data } = await apiClient.get<ConsultationHistoryItem[]>('/consultation/history/');
    return data;
  },

  async deleteConsultation(consultationId: number): Promise<{ message: string }> {
    const { data } = await apiClient.delete<{ message: string }>(
      `/consultation/delete/${consultationId}/`
    );
    return data;
  },

  async getPatientCaseDetail(caseId: number): Promise<CaseDetail> {
    const { data } = await apiClient.get<CaseDetail>(`/patient/case/${caseId}/`);
    return data;
  },

  async getPatientLatestCase(): Promise<CaseDetail> {
    const { data } = await apiClient.get<CaseDetail>('/patient/latest-case/');
    return data;
  },
};
