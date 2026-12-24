import { apiClient } from './api';
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  ResetPasswordPayload,
} from '../types';

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/token/', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/register/', payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>(
      '/simple-reset-password/',
      payload
    );
    return data;
  },
};
