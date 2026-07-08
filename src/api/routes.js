import client from './client';

/**
 * Fetch paginated or filtered list of pickup routes.
 * @param {Object} params - { route_date, status }
 */
export const fetchPickupRoutes = async (params) => {
  const response = await client.get('/admin/pickup-routes', { params });
  return response.data;
};

/**
 * Fetch detailed view of a pickup route.
 * @param {number|string} id 
 */
export const fetchPickupRouteDetail = async (id) => {
  const response = await client.get(`/admin/pickup-routes/${id}`);
  return response.data;
};

/**
 * Generate a new pickup route.
 * @param {Object} data - { route_date, vehicle_id, driver_user_id, request_ids, use_backup_date }
 */
export const generatePickupRoute = async (data) => {
  const response = await client.post('/admin/pickup-routes/generate', data);
  return response.data;
};
