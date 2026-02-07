import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/', userController.findAll.bind(userController));
router.get('/:id', userController.findById.bind(userController));
router.post('/', userController.create.bind(userController));
router.patch('/:id', userController.update.bind(userController));
router.delete('/:id', userController.delete.bind(userController));

export default router;
