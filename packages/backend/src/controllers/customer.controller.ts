import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { customerService } from '../services/customer.service.js';

const createCustomerSchema = z.object({
  name: z.string().min(1, '名前を入力してください'),
  email: z.string().email('有効なメールアドレスを入力してください').optional().nullable(),
  phone: z.string().min(1, '電話番号を入力してください'),
  occupation: z.string().optional().nullable(),
  income: z.number().positive('年収は正の数で入力してください').optional().nullable(),
  desiredArea: z.string().optional().nullable(),
  desiredRent: z.number().positive('希望賃料は正の数で入力してください').optional().nullable(),
  desiredLayout: z.string().optional().nullable(),
  moveInDate: z.coerce.date().optional().nullable(),
  notes: z.string().optional().nullable(),
});

const updateCustomerSchema = createCustomerSchema.partial();

export class CustomerController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const customers = await customerService.findAll(userId, isAdmin);
      res.json(customers);
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const customer = await customerService.findById(req.params.id, userId, isAdmin);
      res.json(customer);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createCustomerSchema.parse(req.body);
      const userId = req.user!.userId;
      const customer = await customerService.create(
        {
          ...data,
          email: data.email ?? undefined,
          occupation: data.occupation ?? undefined,
          income: data.income ?? undefined,
          desiredArea: data.desiredArea ?? undefined,
          desiredRent: data.desiredRent ?? undefined,
          desiredLayout: data.desiredLayout ?? undefined,
          moveInDate: data.moveInDate ?? undefined,
          notes: data.notes ?? undefined,
        },
        userId
      );
      res.status(201).json(customer);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updateCustomerSchema.parse(req.body);
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const customer = await customerService.update(req.params.id, data as Parameters<typeof customerService.update>[1], userId, isAdmin);
      res.json(customer);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      await customerService.delete(req.params.id, userId, isAdmin);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  async findMatches(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const properties = await customerService.findMatchingProperties(req.params.id, userId, isAdmin);
      res.json(properties);
    } catch (error) {
      next(error);
    }
  }
}

export const customerController = new CustomerController();
