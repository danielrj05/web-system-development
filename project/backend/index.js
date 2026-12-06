import express from 'express';
import cors from 'cors';
import userRouter from './routes/userRoutes.js';
import componentRouter from './routes/componentRoutes.js';
import { requestLogger } from './middlewares/requestLoggerMiddleware.js';
import { unknownEndpoint } from './middlewares/unknownEndpointMiddleware.js';
import { errorHandler } from './middlewares/errorHandlerMiddleware.js';

const app = express();

// Solo se aceptan peticiones desde el frontend (CORS_ORIGIN en el .env)
app.use(cors({ origin: process.env.CORS_ORIGIN }));

// El json-parser va antes del logger, si no request.body todavía no existe
app.use(express.json());
app.use(requestLogger);

app.use('/api/users', userRouter);
app.use('/api/components', componentRouter);

// Estos dos siempre al final: primero las rutas que no existen y luego los errores
app.use(unknownEndpoint);
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
