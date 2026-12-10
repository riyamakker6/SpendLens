import api from './api';

export const budgetService = {
  async getOverall() {
    const { data } = await api.get('/budget');
    return data;
  },
  
  async updateOverall(budget) {
    const { data } = await api.put('/budget', { budget });
    return data;
  },
  
  async getCategories(month = 'default') {
    const { data } = await api.get('/budget/categories', { params: { month } });
    return data;
  },
  
  async upsertCategory(payload) {
    const { data } = await api.put('/budget/categories', payload);
    return data;
  },
  
  async removeCategory(id) {
    const { data } = await api.delete(`/budget/categories/${encodeURIComponent(id)}`);
    return data;
  },
};
