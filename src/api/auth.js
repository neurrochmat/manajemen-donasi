import client from './client';

/**
 * Log in a user.
 * @param {Object} credentials - { email, password }
 */
export const loginUser = async (credentials) => {
  const response = await client.post('/auth/login', credentials);
  if (response.data && response.data.success) {
    const { token, user } = response.data.data;
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user_role', user.role);
    localStorage.setItem('user_name', user.name);
  }
  return response.data;
};

/**
 * Log out the currently authenticated user.
 */
export const logoutUser = async () => {
  try {
    await client.post('/auth/logout');
  } finally {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_name');
  }
};

/**
 * Get current user profile details.
 */
export const getProfile = async () => {
  const response = await client.get('/auth/me');
  return response.data;
};
