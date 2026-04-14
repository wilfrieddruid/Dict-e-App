// src/services/api.service.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ Adapte selon ton mode de test :
// Vrai téléphone   → ton IP locale
// Simulateur iOS   → localhost
// Emulateur Android → 10.0.2.2
const BASE_URL = 'http://192.168.1.74:3000/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Intercepteur requête ─────────────────────────
api.interceptors.request.use(async (config) => {
  // Ne pas ajouter le token sur les routes auth
  const isAuthRoute =
    config.url?.includes('/auth/login') ||
    config.url?.includes('/auth/register') ||
    config.url?.includes('/auth/refresh');

  if (!isAuthRoute) {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token ajouté pour:', config.url);
    } else {
      console.log('⚠️ Pas de token pour:', config.url);
    }
  }

  return config;
});

// ── Intercepteur réponse ─────────────────────────
api.interceptors.response.use(
  (response) => {
    console.log('✅ Réponse OK:', response.config.url, response.status);
    return response;
  },
  async (error) => {
    console.log(
      '❌ Erreur:',
      error.config?.url,
      error.response?.status,
      error.response?.data?.message,
    );

    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        await AsyncStorage.setItem('accessToken',  data.accessToken);
        await AsyncStorage.setItem('refreshToken', data.refreshToken);

        originalRequest.headers.Authorization =
          `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch {
        await AsyncStorage.multiRemove([
          'accessToken', 'refreshToken', 'user',
        ]);
      }
    }

    return Promise.reject(error);
  },
);