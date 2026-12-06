import { Router } from 'express';
import { signUp, login } from '../controllers/userController.js';
import { getProfile } from '../controllers/profileController.js';
import { userExtractor } from '../middlewares/userExtractorMiddleware.js';

const userRouter = Router();

userRouter.post('/signup', signUp);
userRouter.post('/login', login);
userRouter.get('/profile', userExtractor, getProfile);

export default userRouter;
