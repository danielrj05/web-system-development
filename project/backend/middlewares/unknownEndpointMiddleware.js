// Si ninguna ruta ha respondido, la ruta no existe
export const unknownEndpoint = (request, response) => {
  response.status(404).json({ error: 'unknown endpoint' });
};
