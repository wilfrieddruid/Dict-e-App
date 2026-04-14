// // src/services/users.service.ts
// import { api } from './api.service';

// export const usersService = {

//   async getMe() {
//     const { data } = await api.get('/users/me');
//     return data;
//   },

//   async getMyStatistics() {
//     const { data } = await api.get('/users/me/statistics');
//     return data;
//   },

//   async getMyHistory(page = 1, limit = 20) {
//     const { data } = await api.get(
//       `/users/me/history?page=${page}&limit=${limit}`
//     );
//     return data;
//   },

//   async updateProfile(payload: { username?: string; preferredLanguage?: string }) {
//     const { data } = await api.put('/users/me', payload);
//     return data;
//   },

//   async updateAvatar(avatarUrl: string) {
//     const { data } = await api.patch('/users/me/avatar', { avatarUrl });
//     return data;
//   },
// };


// src/services/users.service.ts
import { api } from './api.service';

export const usersService = {

  async getMe() {
    const { data } = await api.get('/users/me');
    return data;
  },

  async updateProfile(payload: {
    username?: string;
    preferredLanguage?: string;
  }) {
    const { data } = await api.put('/users/me', payload);
    return data;
  },

  async getStatistics() {
    const { data } = await api.get('/users/me/statistics');
    return data;
  },

  // ✅ Méthode ajoutée
  async getHistory(page = 1, limit = 20) {
    const { data } = await api.get(
      `/users/me/history?page=${page}&limit=${limit}`,
    );
    return data;
  },

//   async updateProfile(payload: {
//   username?:         string;
//   preferredLanguage?: string;
// }) {
//   const { data } = await api.put('/users/me', payload);
//   return data;
// },
};