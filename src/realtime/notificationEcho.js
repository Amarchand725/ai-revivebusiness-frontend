import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import api from '../api/config';

const reverbConfig = () => ({
  key: process.env.REACT_APP_REVERB_APP_KEY,
  host: process.env.REACT_APP_REVERB_HOST,
  port: Number(process.env.REACT_APP_REVERB_PORT || 8080),
  scheme: process.env.REACT_APP_REVERB_SCHEME || 'http',
  authEndpoint: process.env.REACT_APP_BROADCAST_AUTH_URL,
});

export const hasRealtimeConfiguration = () => {
  const config = reverbConfig();
  return Boolean(config.key && config.host && config.authEndpoint);
};

/** Create the single authenticated connection owned by RealtimeNotificationsProvider. */
export const createNotificationEcho = () => {
  const config = reverbConfig();
  if (!hasRealtimeConfiguration()) return null;

  return new Echo({
    broadcaster: 'reverb',
    key: config.key,
    wsHost: config.host,
    wsPort: config.port,
    wssPort: config.port,
    forceTLS: config.scheme === 'https',
    enabledTransports: ['ws', 'wss'],
    authEndpoint: config.authEndpoint,
    // Reuse the existing Axios Bearer-token interceptor and backend authorization.
    authorizer: (channel) => ({
      authorize: (socketId, callback) => {
        api
          .post(config.authEndpoint, {
            socket_id: socketId,
            channel_name: channel.name,
          })
          .then((response) => callback(null, response.data))
          .catch((error) => callback(error));
      },
    }),
  });
};

export const connectToUserNotifications = ({
  userId,
  onNotification,
  onStatusChange,
  onReconnect,
}) => {
  const echo = createNotificationEcho();
  if (!echo || !userId) {
    onStatusChange('fallback');
    return () => {};
  }

  const channelName = `App.Models.User.${userId}`;
  const channel = echo.private(channelName);
  const connection = echo.connector.pusher.connection;
  let wasDisconnected = false;

  channel.notification(onNotification);
  channel.error(() => onStatusChange('fallback'));

  connection.bind('connected', () => {
    onStatusChange('connected');
    if (wasDisconnected) onReconnect();
    wasDisconnected = false;
  });
  connection.bind('disconnected', () => {
    wasDisconnected = true;
    onStatusChange('fallback');
  });
  connection.bind('unavailable', () => {
    wasDisconnected = true;
    onStatusChange('fallback');
  });
  connection.bind('failed', () => {
    wasDisconnected = true;
    onStatusChange('fallback');
  });

  return () => {
    channel.stopListening('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated');
    echo.leaveChannel(channelName);
    echo.disconnect();
  };
};

window.Pusher = Pusher;
