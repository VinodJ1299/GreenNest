import api from './api';

export const fetchNotifications = async (params = {}) => {
  const response = await api.get('/notifications', { params });
  return response.data;
};

export const fetchUnreadCount = async () => {
  const response = await api.get('/notifications/unread-count');
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.patch('/notifications/read-all');
  return response.data;
};

export const deleteNotificationItem = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};
