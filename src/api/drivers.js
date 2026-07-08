import client from './client';

/**
 * Fetch list of all driver accounts.
 */
export const fetchDrivers = async () => {
  const response = await client.get('/admin/drivers');
  return response.data;
};

/**
 * Register a new driver.
 * @param {Object} data - { name, email, phone, password }
 */
export const createDriver = async (data) => {
  const response = await client.post('/admin/drivers', data);
  return response.data;
};

/**
 * Update active status of a driver.
 * @param {number|string} id 
 * @param {boolean} isActive 
 */
export const updateDriverActive = async (id, isActive) => {
  const response = await client.patch(`/admin/drivers/${id}/active`, { is_active: isActive });
  return response.data;
};
