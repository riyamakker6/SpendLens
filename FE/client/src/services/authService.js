import api from './api';

export const authService = {
  async signup(payload) {
    const { data } = await api.post('/auth/signup', payload);
    return data;
  },
  
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  async me() {
    const { data } = await api.get('/auth/me');
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload);
    return data;
  },
  async updatePassword(payload) {
    const { data } = await api.put('/auth/password', payload);
    return data;
  },
};
