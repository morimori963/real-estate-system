import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { propertyService } from '../services/property.service.js';

const createPropertySchema = z.object({
  name: z.string().min(1, '物件名を入力してください'),
  address: z.string().min(1, '住所を入力してください'),
  rent: z.number().positive('賃料は正の数で入力してください'),
  deposit: z.number().min(0, '敷金は0以上で入力してください'),
  keyMoney: z.number().min(0, '礼金は0以上で入力してください'),
  layout: z.string().min(1, '間取りを入力してください'),
  area: z.number().positive('面積は正の数で入力してください'),
  floor: z.number().int().positive('階数は正の整数で入力してください'),
  builtYear: z.number().int().positive('築年を入力してください'),
  nearestStation: z.string().min(1, '最寄り駅を入力してください'),
  walkMinutes: z.number().int().min(0, '徒歩分は0以上で入力してください'),
  features: z.array(z.string()).default([]),
  status: z.enum(['AVAILABLE', 'RESERVED', 'OCCUPIED']).optional(),
  images: z.array(z.string()).default([]),
  recommendation: z.string().optional(),
  notes: z.string().optional(),
});

const updatePropertySchema = createPropertySchema.partial();

const filterSchema = z.object({
  status: z.enum(['AVAILABLE', 'RESERVED', 'OCCUPIED']).optional(),
  minRent: z.coerce.number().optional(),
  maxRent: z.coerce.number().optional(),
  layout: z.string().optional(),
  area: z.string().optional(),
});

export class PropertyController {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = filterSchema.parse(req.query);
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const properties = await propertyService.findAll(filters, userId, isAdmin);
      res.json(properties);
    } catch (error) {
      next(error);
    }
  }

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const property = await propertyService.findById(req.params.id, userId, isAdmin);
      res.json(property);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const data = createPropertySchema.parse(req.body);
      const userId = req.user!.userId;
      const property = await propertyService.create(data, userId);
      res.status(201).json(property);
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const data = updatePropertySchema.parse(req.body);
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      const property = await propertyService.update(req.params.id, data, userId, isAdmin);
      res.json(property);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const isAdmin = req.user!.role === 'ADMIN';
      await propertyService.delete(req.params.id, userId, isAdmin);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

export const propertyController = new PropertyController();
