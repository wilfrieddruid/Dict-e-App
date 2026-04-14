// src/services/dictation.service.ts
import { api } from './api.service';

export const dictationService = {

  async getByLevel(levelId: string) {
    const { data } = await api.get(`/levels/${levelId}/dictations`);
    return data;
  },

  async getOne(dictationId: string) {
    const { data } = await api.get(`/dictations/${dictationId}`);
    return data;
  },

  async submit(dictationId: string, payload: {
    userText:        string;
    timeTakenSeconds: number;
    hintsUsed:       number;
    ttsSpeedUsed?:   number;
  }) {
    const { data } = await api.post(
      `/dictations/${dictationId}/submit`,
      payload,
    );
    return data;
  },

  async getHint(dictationId: string, hintNumber: number) {
    const { data } = await api.get(
      `/dictations/${dictationId}/hint/${hintNumber}`,
    );
    return data;
  },
};