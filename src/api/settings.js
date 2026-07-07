import client from './client';

/**
 * Fetch all system settings (Admin only).
 */
export const fetchSettings = async () => {
  const response = await client.get('/admin/settings');
  return response.data;
};

/**
 * Update system settings (Admin only).
 * @param {Object} settings - key-value pairs of settings to update
 */
export const updateSettings = async (settings) => {
  const response = await client.patch('/admin/settings', settings);
  return response.data;
};
