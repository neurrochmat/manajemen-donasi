import client from './client';

/**
 * Fetch all active routes assigned to the logged-in driver.
 */
export const fetchDriverTasks = async () => {
  const response = await client.get('/driver/pickup-routes/active');
  return response.data;
};

/**
 * Fetch detail stops of a specific route assigned to the driver.
 * @param {number|string} id 
 */
export const fetchDriverTaskDetail = async (id) => {
  const response = await client.get(`/driver/pickup-routes/${id}`);
  return response.data;
};

/**
 * Reveal full donor phone number auditably.
 * @param {number|string} stopId 
 */
export const revealStopContact = async (stopId) => {
  const response = await client.post(`/driver/pickup-route-stops/${stopId}/reveal-contact`);
  return response.data;
};

/**
 * Update stop status (dalam_perjalanan, selesai, gagal).
 * @param {number|string} stopId 
 * @param {Object} data - { stop_status, failure_reason }
 */
export const updateStopStatus = async (stopId, data) => {
  const response = await client.patch(`/driver/pickup-route-stops/${stopId}/status`, data);
  return response.data;
};
