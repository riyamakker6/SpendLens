import api from './api';

export const subscriptionService = {
  async list() {
    const { data } = await api.get('/subscriptions');
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/subscriptions/${encodeURIComponent(id)}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/subscriptions', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/subscriptions/${encodeURIComponent(id)}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/subscriptions/${encodeURIComponent(id)}`);
    return data;
  },
};
