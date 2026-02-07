import { Router } from 'express';
import { propertyController } from '../controllers/property.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', propertyController.findAll.bind(propertyController));
router.get('/:id', propertyController.findById.bind(propertyController));
router.post('/', propertyController.create.bind(propertyController));
router.patch('/:id', propertyController.update.bind(propertyController));
router.delete('/:id', propertyController.delete.bind(propertyController));

export default router;
