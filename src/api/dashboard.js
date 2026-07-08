import client from './client';

/**
 * Fetch dashboard overview metrics.
 */
export const fetchDashboardSummary = async () => {
  const response = await client.get('/admin/dashboard/summary');
  return response.data;
};
