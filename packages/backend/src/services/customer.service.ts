import { prisma } from '../utils/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

function parseProperty(property: Record<string, unknown>) {
  return {
    ...property,
    features: JSON.parse(property.features as string || '[]'),
    images: JSON.parse(property.images as string || '[]'),
  };
}

export class CustomerService {
  async findAll(userId: string, isAdmin: boolean) {
    const where = isAdmin ? {} : { userId };

    return prisma.customer.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string, isAdmin: boolean) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        deals: {
          include: {
            property: {
              select: { id: true, name: true, address: true, rent: true },
            },
          },
        },
      },
    });

    if (!customer) {
      throw new AppError(404, '顧客が見つかりません');
    }

    if (!isAdmin && customer.userId !== userId) {
      throw new AppError(403, 'この顧客へのアクセス権限がありません');
    }

    return customer;
  }

  async create(
    data: {
      name: string;
      email?: string;
      phone: string;
      occupation?: string;
      income?: number;
      desiredArea?: string;
      desiredRent?: number;
      desiredLayout?: string;
      moveInDate?: Date;
      notes?: string;
    },
    userId: string
  ) {
    return prisma.customer.create({
      data: {
        ...data,
        userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      phone: string;
      occupation: string;
      income: number;
      desiredArea: string;
      desiredRent: number;
      desiredLayout: string;
      moveInDate: Date;
      notes: string;
    }>,
    userId: string,
    isAdmin: boolean
  ) {
    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer) {
      throw new AppError(404, '顧客が見つかりません');
    }

    if (!isAdmin && customer.userId !== userId) {
      throw new AppError(403, 'この顧客を編集する権限がありません');
    }

    return prisma.customer.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async delete(id: string, userId: string, isAdmin: boolean) {
    const customer = await prisma.customer.findUnique({ where: { id } });

    if (!customer) {
      throw new AppError(404, '顧客が見つかりません');
    }

    if (!isAdmin && customer.userId !== userId) {
      throw new AppError(403, 'この顧客を削除する権限がありません');
    }

    await prisma.customer.delete({ where: { id } });
  }

  async findMatchingProperties(id: string, userId: string, isAdmin: boolean) {
    const customer = await this.findById(id, userId, isAdmin);

    const where: Record<string, unknown> = {
      status: 'AVAILABLE',
    };

    if (customer.desiredRent) {
      where.rent = { lte: customer.desiredRent };
    }

    if (customer.desiredLayout) {
      where.layout = customer.desiredLayout;
    }

    if (customer.desiredArea) {
      where.address = { contains: customer.desiredArea };
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { rent: 'asc' },
    });

    return properties.map((p) => parseProperty(p as unknown as Record<string, unknown>));
  }
}

export const customerService = new CustomerService();
