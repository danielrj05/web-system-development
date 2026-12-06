import { Router } from 'express';
import { signUp, login } from '../controllers/userController.js';

const userRouter = Router();

// Las dos rutas son públicas: todavía no hay token
userRouter.post('/', signUp);
userRouter.post('/login', login);

export default userRouter;
