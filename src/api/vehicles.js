import client from './client';

/**
 * Fetch list of all vehicles.
 */
export const fetchVehicles = async () => {
  const response = await client.get('/admin/vehicles');
  return response.data;
};

/**
 * Fetch details of a single vehicle.
 * @param {number|string} id 
 */
export const fetchVehicleDetail = async (id) => {
  const response = await client.get(`/admin/vehicles/${id}`);
  return response.data;
};

/**
 * Create a new vehicle.
 * @param {Object} data 
 */
export const createVehicle = async (data) => {
  const response = await client.post('/admin/vehicles', data);
  return response.data;
};

/**
 * Update an existing vehicle.
 * @param {number|string} id 
 * @param {Object} data 
 */
export const updateVehicle = async (id, data) => {
  const response = await client.put(`/admin/vehicles/${id}`, data);
  return response.data;
};

/**
 * Soft delete a vehicle.
 * @param {number|string} id 
 */
export const deleteVehicle = async (id) => {
  const response = await client.delete(`/admin/vehicles/${id}`);
  return response.data;
};
