import express from 'express';
import cors from 'cors';
import userRouter from './routes/userRoutes.js';
import componentRouter from './routes/componentRoutes.js';

const app = express();

// Solo se aceptan peticiones desde el frontend (CORS_ORIGIN en el .env)
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());

app.use('/api/users', userRouter);
app.use('/api/components', componentRouter);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
