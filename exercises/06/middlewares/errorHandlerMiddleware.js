export const errorHandler = (error, request, response, next) => {
  console.error(error.message);

  if (response.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'malformatted JSON' });
  }

  response.status(500).json({ error: 'internal server error' });
};
