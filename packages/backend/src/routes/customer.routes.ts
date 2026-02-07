import { Router } from 'express';
import { customerController } from '../controllers/customer.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', customerController.findAll.bind(customerController));
router.get('/:id', customerController.findById.bind(customerController));
router.post('/', customerController.create.bind(customerController));
router.patch('/:id', customerController.update.bind(customerController));
router.delete('/:id', customerController.delete.bind(customerController));
router.get('/:id/matches', customerController.findMatches.bind(customerController));

export default router;
