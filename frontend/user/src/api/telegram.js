import { demo, isDemo, request } from './client.js';

export const getTelegramLink = (signal) => isDemo()
  ? demo('readTelegram')
  : request('/api/me/telegram', { signal });
export const startTelegramLink = () => isDemo()
  ? demo('linkTelegram')
  : request('/api/me/telegram', { method: 'POST' });
export const deleteTelegramLink = () => isDemo()
  ? demo('unlinkTelegram')
  : request('/api/me/telegram', { method: 'DELETE' });
