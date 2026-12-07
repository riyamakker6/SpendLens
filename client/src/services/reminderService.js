import api from './api';

export const reminderService = {
  async renewals() {
    const { data } = await api.get('/reminders/renewals');
    return data;
  },
};
