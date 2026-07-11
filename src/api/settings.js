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
  const isFormData = settings instanceof FormData;
  const method = isFormData ? 'post' : 'patch';
  const headers = isFormData ? { 'Content-Type': 'multipart/form-data' } : {};

  const response = await client({
    method,
    url: '/admin/settings',
    data: settings,
    headers,
  });
  return response.data;
};
