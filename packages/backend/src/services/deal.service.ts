import { prisma } from '../utils/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

type DealStatus = 'INQUIRY' | 'VIEWING' | 'VIEWED' | 'APPLICATION' | 'SCREENING' | 'APPROVED' | 'CONTRACT' | 'CANCELED';

interface DealFilters {
  status?: DealStatus;
  propertyId?: string;
  customerId?: string;
}

export class DealService {
  async findAll(filters: DealFilters, userId: string, isAdmin: boolean) {
    const where: Record<string, unknown> = {};

    if (!isAdmin) {
      where.userId = userId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.propertyId) {
      where.propertyId = filters.propertyId;
    }

    if (filters.customerId) {
      where.customerId = filters.customerId;
    }

    return prisma.deal.findMany({
      where,
      include: {
        property: {
          select: { id: true, name: true, address: true, rent: true },
        },
        customer: {
          select: { id: true, name: true, phone: true },
        },
        createdBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findById(id: string, userId: string, isAdmin: boolean) {
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        property: true,
        customer: true,
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    if (!deal) {
      throw new AppError(404, '案件が見つかりません');
    }

    if (!isAdmin && deal.userId !== userId) {
      throw new AppError(403, 'この案件へのアクセス権限がありません');
    }

    return deal;
  }

  async create(
    data: {
      propertyId: string;
      customerId: string;
      status?: DealStatus;
      viewingDate?: Date;
      notes?: string;
    },
    userId: string
  ) {
    const property = await prisma.property.findUnique({ where: { id: data.propertyId } });
    if (!property) {
      throw new AppError(404, '物件が見つかりません');
    }

    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) {
      throw new AppError(404, '顧客が見つかりません');
    }

    return prisma.deal.create({
      data: {
        ...data,
        userId,
      },
      include: {
        property: {
          select: { id: true, name: true, address: true, rent: true },
        },
        customer: {
          select: { id: true, name: true, phone: true },
        },
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async update(
    id: string,
    data: Partial<{
      status: DealStatus;
      viewingDate: Date;
      notes: string;
    }>,
    userId: string,
    isAdmin: boolean
  ) {
    const deal = await prisma.deal.findUnique({ where: { id } });

    if (!deal) {
      throw new AppError(404, '案件が見つかりません');
    }

    if (!isAdmin && deal.userId !== userId) {
      throw new AppError(403, 'この案件を編集する権限がありません');
    }

    if (data.status === 'CONTRACT' && deal.status !== 'CONTRACT') {
      await prisma.property.update({
        where: { id: deal.propertyId },
        data: { status: 'OCCUPIED' },
      });
    }

    return prisma.deal.update({
      where: { id },
      data,
      include: {
        property: {
          select: { id: true, name: true, address: true, rent: true },
        },
        customer: {
          select: { id: true, name: true, phone: true },
        },
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async delete(id: string, userId: string, isAdmin: boolean) {
    const deal = await prisma.deal.findUnique({ where: { id } });

    if (!deal) {
      throw new AppError(404, '案件が見つかりません');
    }

    if (!isAdmin && deal.userId !== userId) {
      throw new AppError(403, 'この案件を削除する権限がありません');
    }

    await prisma.deal.delete({ where: { id } });
  }
}

export const dealService = new DealService();
