import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { dealService } from '../services/deal.service.js';

const createDealSchema = z.object({
  propertyId: z.string().uuid('有効な物件IDを指定してください'),
  customerId: z.string().uuid('有効な顧客IDを指定してください'),
  status: z.enum(['INQUIRY', 'VIEWING', 'VIEWED', 'APPLICATION', 'SCREENING', 'APPROVED', 'CONTRACT', 'CANCELED']).optional(),
  viewingDate: z.coerce.date().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const updateDealSchema = z.object({
  status: z.enum(['INQUIRY', 'VIEWING', 'VIEWED', 'APPLICATION', 'SCREENING', 'APPROVED', 'CONTRACT', 'CANCELED']).optional(),
  viewingDate: z.coerce.date().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const filterSchema = z.object({
  status: z.enum(['INQUIRY', 'VIEWING', 'VIEWED', 'APPLICATION', 'SCREENING', 'APPROVED', 'CONTRACT', 'CANCELED']).optional(),
  propertyId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
});

export class DealController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = filterSchema.parse(req.query);
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const deals = await dealService.findAll(filters, userId, isAdmin);
      res.json(deals);
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const deal = await dealService.findById(req.params.id, userId, isAdmin);
      res.json(deal);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createDealSchema.parse(req.body);
      const userId = req.user!.userId;
      const deal = await dealService.create(
        {
          ...data,
          viewingDate: data.viewingDate ?? undefined,
          notes: data.notes ?? undefined,
        },
        userId
      );
      res.status(201).json(deal);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateDealSchema.parse(req.body);
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const deal = await dealService.update(
        req.params.id,
        {
          ...data,
          viewingDate: data.viewingDate ?? undefined,
          notes: data.notes ?? undefined,
        },
        userId,
        isAdmin
      );
      res.json(deal);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      await dealService.delete(req.params.id, userId, isAdmin);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const dealController = new DealController();
