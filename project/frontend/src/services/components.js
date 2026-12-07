import axios from 'axios';

const baseUrl = import.meta.env.VITE_API_BASE_URL;
const componentsUrl = `${baseUrl}/components`;

let token = null;

const setToken = (newToken) => {
  token = `Bearer ${newToken}`;
};

// Todas las peticiones del CRUD necesitan el token en la cabecera Authorization
const getConfig = () => {
  return { headers: { Authorization: token } };
};

const getAll = () => {
  const request = axios.get(componentsUrl, getConfig());
  return request.then((response) => response.data);
};

const getById = (id) => {
  const request = axios.get(`${componentsUrl}/${id}`, getConfig());
  return request.then((response) => response.data);
};

const create = (component) => {
  const request = axios.post(componentsUrl, component, getConfig());
  return request.then((response) => response.data);
};

const update = (id, component) => {
  const request = axios.put(`${componentsUrl}/${id}`, component, getConfig());
  return request.then((response) => response.data);
};

const remove = (id) => {
  return axios.delete(`${componentsUrl}/${id}`, getConfig());
};

export default { setToken, getAll, getById, create, update, remove };
