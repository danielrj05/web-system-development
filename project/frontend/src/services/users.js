import axios from 'axios';

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const usersUrl = `${baseUrl}/users`;

// newUser = { username, name, password } -> devuelve { id, username, name }
const create = async (newUser) => {
  const response = await axios.post(usersUrl, newUser);
  return response.data;
};

export default { create };
