import client from './client';

/**
 * Submit a public donation request with items and uploaded photos.
 * @param {FormData} formData - FormData object containing all text fields and file attachments.
 */
export const submitPublicDonation = async (formData) => {
  const response = await client.post('/public/donations', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Fetch public settings (such as custom item size descriptions).
 */
export const fetchPublicSettings = async () => {
  const response = await client.get('/public/settings');
  return response.data;
};
