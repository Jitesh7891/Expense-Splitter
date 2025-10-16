const API_BASE_URL = 'http://localhost:4000/api';

export const apiClient = async ({ endpoint, method = 'GET', body = null, user = null }) => {
  const headers = { 'Content-Type': 'application/json' };
  if (user) {
    headers['x-user-id'] = user._id;
  }

  const config = { method, headers };
  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'API request failed');
    return data;
  } catch (error) {
    console.error('API Client Error:', error);
    throw error;
  }
};