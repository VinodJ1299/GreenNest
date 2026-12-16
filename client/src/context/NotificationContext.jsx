import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { useAuth } from './AuthContext';
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotificationItem,
} from '../services/notificationService';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchNotifications({ page: 1, limit: 10 });
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load notifications.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  // Gentle 60-second poll for unread count only when authenticated
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const timer = setInterval(async () => {
      try {
        const data = await fetchUnreadCount();
        if (typeof data?.unreadCount === 'number') {
          setUnreadCount(data.unreadCount);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 60000);

    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const markAsRead = async (id) => {
    const data = await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
    if (typeof data?.unreadCount === 'number') {
      setUnreadCount(data.unreadCount);
    }
    return data;
  };

  const markAllAsRead = async () => {
    const data = await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    return data;
  };

  const removeNotification = async (id) => {
    const data = await deleteNotificationItem(id);
    setNotifications((prev) => prev.filter((n) => n._id !== id));
    if (typeof data?.unreadCount === 'number') {
      setUnreadCount(data.unreadCount);
    }
    return data;
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        removeNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      'useNotifications must be used within a NotificationProvider'
    );
  }
  return context;
}
