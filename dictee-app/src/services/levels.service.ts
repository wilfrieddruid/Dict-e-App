// src/services/levels.service.ts
import { api } from './api.service';
import { Level } from '../types/level.types';

export const levelsService = {

  async getAll(): Promise<{ levels: Level[]; userXp: number; userCurrentLevel: number }> {
    const { data } = await api.get('/levels');
    return data;
  },

  async getLevelWithDictations(levelId: string) {
    const { data } = await api.get(`/levels/${levelId}/dictations`);
    return data;
  },

  async getMyProgress() {
    const { data } = await api.get('/levels/me/progress');
    return data;
  },
};