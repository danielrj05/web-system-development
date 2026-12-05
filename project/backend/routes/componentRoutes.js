import { Router } from 'express';
import { userExtractor } from '../middlewares/userExtractorMiddleware.js';

const componentRouter = Router();

// Todas las rutas de componentes necesitan un usuario
componentRouter.use(userExtractor);

export default componentRouter;
