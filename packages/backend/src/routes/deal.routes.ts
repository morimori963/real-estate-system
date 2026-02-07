import { Router } from 'express';
import { dealController } from '../controllers/deal.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', dealController.findAll.bind(dealController));
router.get('/:id', dealController.findById.bind(dealController));
router.post('/', dealController.create.bind(dealController));
router.patch('/:id', dealController.update.bind(dealController));
router.delete('/:id', dealController.delete.bind(dealController));

export default router;
