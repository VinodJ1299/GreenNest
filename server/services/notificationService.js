import Notification from '../models/Notification.js';

/**
 * Safely creates a persistent notification for a recipient.
 * Never throws so notification failures cannot corrupt orders, bookings, or approvals.
 */
export const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedEntityType = '',
  relatedEntityId = null,
  dedupeKey,
}) => {
  if (!recipient) return null;

  try {
    const payload = {
      recipient,
      type,
      title,
      message,
      relatedEntityType,
      relatedEntityId,
    };

    if (dedupeKey) {
      payload.dedupeKey = dedupeKey;
    }

    return await Notification.create(payload);
  } catch (error) {
    // Ignore duplicate dedupeKey errors cleanly
    if (error.code === 11000) {
      return null;
    }
    console.error('Notification creation error:', error.message);
    return null;
  }
};

/**
 * Creates notifications for multiple recipients safely.
 */
export const createNotifications = async (items = []) => {
  if (!Array.isArray(items) || items.length === 0) return [];
  return Promise.all(items.map((item) => createNotification(item)));
};
