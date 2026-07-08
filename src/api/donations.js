import client from './client';

/**
 * Fetch paginated donation requests for admin dashboard.
 * @param {Object} params - { status, donation_method, source_information, date_from, date_to, page }
 */
export const fetchAdminDonations = async (params) => {
  const response = await client.get('/admin/donation-requests', { params });
  return response.data;
};

/**
 * Fetch detailed view of a single donation request.
 * @param {number|string} id - donation request ID
 */
export const fetchAdminDonationDetail = async (id) => {
  const response = await client.get(`/admin/donation-requests/${id}`);
  return response.data;
};

/**
 * Approve or reject a pending request.
 * @param {number|string} id - donation request ID
 * @param {Object} data - { action: 'verify'|'reject', notes }
 */
export const verifyDonation = async (id, data) => {
  const response = await client.post(`/admin/donation-requests/${id}/verify`, data);
  return response.data;
};

/**
 * Change status of a verified donation request.
 * @param {number|string} id - donation request ID
 * @param {Object} data - { status, reason }
 */
export const updateDonationStatus = async (id, data) => {
  const response = await client.patch(`/admin/donation-requests/${id}/status`, data);
  return response.data;
};
