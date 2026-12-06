// Middleware de errores: Express lo reconoce porque tiene 4 parámetros
export const errorHandler = (error, request, response, next) => {
  console.error(error.message);

  if (response.headersSent) {
    return next(error);
  }

  // JSON mal escrito en el body: express.json() lo marca con este type
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'malformatted JSON' });
  }

  // 23505 es el código de PostgreSQL cuando se rompe un UNIQUE (username repetido)
  if (error.cause && error.cause.code === '23505') {
    return response.status(409).json({ error: 'username already taken' });
  }

  // En desarrollo enseñamos el mensaje para depurar; en producción no damos pistas
  if (process.env.NODE_ENV === 'development') {
    return response.status(500).json({ error: error.message });
  }
  response.status(500).json({ error: 'internal server error' });
};
