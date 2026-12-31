import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { baseApi } from '../store/api/baseApi';
import { connectToUserNotifications } from '../realtime/notificationEcho';

const notificationTags = [
  { type: 'Notification', id: 'UNREAD' },
  { type: 'Notification', id: 'LIST' },
];

const fallbackInterval = () => {
  const configured = Number(process.env.REACT_APP_NOTIFICATION_FALLBACK_INTERVAL || 30000);
  return Number.isFinite(configured) ? Math.max(configured, 5000) : 30000;
};

/** Keeps the existing notification queries current with or without WebSockets. */
const RealtimeNotificationsProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useAuth();
  const userId = user?.uuid || user?.id;
  const [realtimeStatus, setRealtimeStatus] = useState('fallback');


  const refreshNotifications = useCallback(() => {
    dispatch(baseApi.util.invalidateTags(notificationTags));
  }, [dispatch]);

  const updateStatus = useCallback((status) => {

    setRealtimeStatus(status);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      updateStatus('fallback');
      return undefined;
    }

    return connectToUserNotifications({
      userId,
      onStatusChange: updateStatus,
      onReconnect: refreshNotifications,
      onNotification: (notification) => {
        refreshNotifications();
        if (notification?.title) {
          toast.info(notification.title, { toastId: `realtime-${notification.id || notification.title}` });
        }
      },
    });
  }, [isAuthenticated, userId, refreshNotifications, updateStatus]);

  useEffect(() => {
    if (!isAuthenticated || realtimeStatus === 'connected') return undefined;

    // The normal queries handle initial loading; polling is only the transport fallback.
    const interval = window.setInterval(refreshNotifications, fallbackInterval());
    return () => window.clearInterval(interval);
  }, [isAuthenticated, realtimeStatus, refreshNotifications]);

  return children;
};

export default RealtimeNotificationsProvider;
