import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { reportService } from '../services/report.service.js';

const periodSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
});

export class ReportController {
  async getMonthlyReport(req: Request, res: Response, next: NextFunction) {
    try {
      const now = new Date();
      const { year, month } = periodSchema.parse({
        year: req.query.year ?? now.getFullYear(),
        month: req.query.month ?? now.getMonth() + 1,
      });
      const report = await reportService.getMonthlyReport(year, month);
      res.json(report);
    } catch (error) {
      next(error);
    }
  }

  async getSalesPerformance(req: Request, res: Response, next: NextFunction) {
    try {
      const now = new Date();
      const { year, month } = periodSchema.parse({
        year: req.query.year ?? now.getFullYear(),
        month: req.query.month ?? now.getMonth() + 1,
      });
      const report = await reportService.getSalesPerformance(year, month);
      res.json(report);
    } catch (error) {
      next(error);
    }
  }

  async getPropertyOccupancy(_req: Request, res: Response, next: NextFunction) {
    try {
      const report = await reportService.getPropertyOccupancy();
      res.json(report);
    } catch (error) {
      next(error);
    }
  }
}

export const reportController = new ReportController();
