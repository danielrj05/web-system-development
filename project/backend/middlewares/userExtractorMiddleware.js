import jwt from 'jsonwebtoken';

// Saca el token de la cabecera "Authorization: Bearer <token>" (como getTokenFrom del módulo 7)
const getTokenFrom = (request) => {
  const authorization = request.get('authorization');
  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.replace('Bearer ', '');
  }
  return null;
};

// Protege las rutas: si el token es válido deja el usuario en request.user
export const userExtractor = (request, response, next) => {
  const token = getTokenFrom(request);
  if (!token) {
    return response.status(401).json({ error: 'token missing' });
  }

  // jwt.verify lanza un error si el token está caducado, modificado o mal firmado,
  // por eso va en un try/catch: así respondemos 401 y nunca 500
  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    console.error('Invalid token:', error.message);
    return response.status(401).json({ error: 'token invalid' });
  }

  if (!decodedToken.id) {
    return response.status(401).json({ error: 'token invalid' });
  }

  request.user = { id: decodedToken.id, username: decodedToken.username };
  next();
};
