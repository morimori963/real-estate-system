import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import propertyRoutes from './property.routes.js';
import customerRoutes from './customer.routes.js';
import dealRoutes from './deal.routes.js';
import reportRoutes from './report.routes.js';
import uploadRoutes from './upload.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/properties', propertyRoutes);
router.use('/customers', customerRoutes);
router.use('/deals', dealRoutes);
router.use('/reports', reportRoutes);
router.use('/upload', uploadRoutes);

export default router;
