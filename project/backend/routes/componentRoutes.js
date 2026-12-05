import { Router } from 'express';
import { userExtractor } from '../middlewares/userExtractorMiddleware.js';
import {
  getComponents,
  getComponentById,
  createComponent,
  updateComponent,
  deleteComponent,
} from '../controllers/componentController.js';

const componentRouter = Router();

// Todas las rutas de componentes necesitan un usuario
componentRouter.use(userExtractor);

componentRouter.get('/', getComponents);
componentRouter.post('/', createComponent);
componentRouter.get('/:id', getComponentById);
componentRouter.put('/:id', updateComponent);
componentRouter.delete('/:id', deleteComponent);

export default componentRouter;
