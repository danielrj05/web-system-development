import axios from 'axios';

// La URL del backend viene del .env (VITE_API_BASE_URL)
const baseUrl = import.meta.env.VITE_API_BASE_URL;
const loginUrl = `${baseUrl}/users/login`;

// credentials = { username, password } -> devuelve { token, username, name }
const login = async (credentials) => {
  const response = await axios.post(loginUrl, credentials);
  return response.data;
};

export default { login };
