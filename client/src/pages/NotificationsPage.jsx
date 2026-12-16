import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { fetchNotifications } from '../services/notificationService';
import { getDashboardPathForUser } from '../routes/ProtectedRoute';

function NotificationsPage({ apiStatus = 'checking' }) {
  const { user } = useAuth();
  const { markAsRead, markAllAsRead, removeNotification, refreshNotifications } =
    useNotifications();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const loadList = useCallback(
    async (targetPage = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await fetchNotifications({
          status: filter,
          page: targetPage,
          limit: 12,
        });
        setItems((prev) =>
          append
            ? [...prev, ...(data.notifications || [])]
            : data.notifications || []
        );
        setPagination(
          data.pagination || { total: 0, page: 1, totalPages: 0 }
        );
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load notifications.'
        );
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    setPage(1);
    loadList(1, false);
  }, [loadList]);

  const resolveDestination = (notif) => {
    if (notif.relatedEntityType === 'order' && notif.relatedEntityId) {
      return user?.role === 'customer'
        ? `/orders/${notif.relatedEntityId}`
        : getDashboardPathForUser(user);
    }
    if (notif.relatedEntityType === 'booking' && notif.relatedEntityId) {
      return user?.role === 'customer'
        ? `/my-bookings/${notif.relatedEntityId}`
        : getDashboardPathForUser(user);
    }
    if (notif.relatedEntityType === 'account') {
      return getDashboardPathForUser(user);
    }
    return null;
  };

  const handleOpen = async (notif) => {
    if (!notif.isRead) {
      await markAsRead(notif._id);
      setItems((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
      );
    }
    const dest = resolveDestination(notif);
    if (dest) navigate(dest);
  };

  const handleMarkRead = async (id) => {
    await markAsRead(id);
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAll = async () => {
    await markAllAsRead();
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleDelete = async (id) => {
    await removeNotification(id);
    setItems((prev) => prev.filter((n) => n._id !== id));
    refreshNotifications();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar />

      <main className="flex-1 bg-cream/45 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                Notification Centre
              </p>
              <h1 className="text-3xl font-semibold text-forest mt-1">
                Your Notifications
              </h1>
            </div>

            {items.some((n) => !n.isRead) && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-forest/30 bg-white text-forest text-xs font-semibold hover:bg-cream self-start sm:self-auto"
              >
                <CheckCheck className="w-4 h-4 text-leaf" />
                <span>Mark all as read</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'read', label: 'Read' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-forest text-white'
                    : 'bg-white border border-sage/40 text-forest hover:bg-cream'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="bg-white border border-sage/35 rounded-xl p-14 flex items-center justify-center gap-3 text-forest">
              <Loader2 className="w-5 h-5 animate-spin text-leaf" />
              <span className="text-sm font-medium">
                Loading notifications...
              </span>
            </div>
          ) : error ? (
            <div className="bg-white border border-red-200 rounded-xl p-10 text-center space-y-4">
              <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
              <p className="text-sm text-ink/75">{error}</p>
              <button
                type="button"
                onClick={() => loadList(1, false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-sage/35 rounded-xl p-12 text-center space-y-3">
              <Bell className="w-8 h-8 text-leaf mx-auto" />
              <h2 className="text-xl font-semibold text-forest">
                No notifications here
              </h2>
              <p className="text-sm text-ink/70 max-w-md mx-auto">
                {filter === 'unread'
                  ? 'You have read all your notifications.'
                  : 'Order, booking, and account updates will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((notif) => (
                <article
                  key={notif._id}
                  className={`bg-white border rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    notif.isRead
                      ? 'border-sage/30'
                      : 'border-leaf/60 bg-cream/35'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpen(notif)}
                    className="text-left flex-1 space-y-1"
                  >
                    <div className="flex items-center gap-2">
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-leaf shrink-0" />
                      )}
                      <h2 className="text-sm sm:text-base font-semibold text-forest">
                        {notif.title}
                      </h2>
                    </div>
                    <p className="text-sm text-ink/75">{notif.message}</p>
                    <p className="text-xs text-ink/50">
                      {new Date(notif.createdAt).toLocaleString('en-IN')}
                    </p>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(notif._id)}
                        aria-label="Mark as read"
                        className="p-2 rounded-md border border-sage/50 text-forest hover:bg-cream"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(notif._id)}
                      aria-label="Delete notification"
                      className="p-2 rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                      title="Delete notification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}

              {page < pagination.totalPages && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => {
                      const next = page + 1;
                      setPage(next);
                      loadList(next, true);
                    }}
                    className="px-5 py-2.5 rounded-md border border-forest/30 bg-white text-forest text-sm font-semibold hover:bg-cream disabled:opacity-60"
                  >
                    {loadingMore ? 'Loading...' : 'Load More'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default NotificationsPage;
