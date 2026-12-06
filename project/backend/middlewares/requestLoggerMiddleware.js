// Imprime en la consola cada petición que llega al servidor
export const requestLogger = (request, response, next) => {
  // La contraseña no se imprime nunca: se cambia por asteriscos en una copia del body
  const body = request.body && request.body.password
    ? { ...request.body, password: '********' }
    : request.body;

  console.log('Method:', request.method);
  console.log('Path:  ', request.path);
  console.log('Body:  ', body);
  console.log('---');
  next();
};
