import { Router } from 'express';
import { reportController } from '../controllers/report.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/monthly', reportController.getMonthlyReport.bind(reportController));
router.get('/sales-performance', reportController.getSalesPerformance.bind(reportController));
router.get('/property-occupancy', reportController.getPropertyOccupancy.bind(reportController));

export default router;
