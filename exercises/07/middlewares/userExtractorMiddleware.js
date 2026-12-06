export const userExtractor = (request, response, next) => {
  request.user = { id: 1, username: 'demo' };
  next();
};
