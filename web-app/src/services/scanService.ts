import { apiClient } from './api';
import type { SaveScanResponse, SkinScan } from '../types';

export const scanService = {
  async detectScan(imageFile: File): Promise<SkinScan> {
    const formData = new FormData();
    formData.append('image', imageFile);
    const { data } = await apiClient.post<SkinScan>('/scan/detect/', formData);
    return data;
  },

  async uploadScan(imageFile: File): Promise<SkinScan> {
    const formData = new FormData();
    formData.append('image', imageFile);
    const { data } = await apiClient.post<SkinScan>('/scan/upload/', formData);
    return data;
  },

  async saveScanResult(payload: {
    image: File;
    disease_name: string;
    confidence: number;
  }): Promise<SaveScanResponse> {
    const formData = new FormData();
    formData.append('image', payload.image);
    formData.append('disease_name', payload.disease_name);
    formData.append('confidence', String(payload.confidence));
    const { data } = await apiClient.post<SaveScanResponse>('/scan/save/', formData);
    return data;
  },

  async getScanHistory(): Promise<SkinScan[]> {
    const { data } = await apiClient.get<SkinScan[]>('/scan/history/');
    return data;
  },

  async getMyScanCount(): Promise<{ scan_count: number }> {
    const { data } = await apiClient.get<{ scan_count: number }>('/my-scans/count/');
    return data;
  },

  async deleteScan(scanId: number): Promise<{ message: string }> {
    const { data } = await apiClient.delete<{ message: string }>(`/delete-scan/${scanId}/`);
    return data;
  },
};
