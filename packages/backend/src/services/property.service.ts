import { prisma } from '../utils/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

type PropertyStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED';

interface PropertyFilters {
  status?: PropertyStatus;
  minRent?: number;
  maxRent?: number;
  layout?: string;
  area?: string;
}

function parseProperty(property: Record<string, unknown>) {
  return {
    ...property,
    features: JSON.parse(property.features as string || '[]'),
    images: JSON.parse(property.images as string || '[]'),
  };
}

export class PropertyService {
  async findAll(filters: PropertyFilters, userId: string, isAdmin: boolean) {
    const where: Record<string, unknown> = {};

    if (!isAdmin) {
      where.userId = userId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.minRent || filters.maxRent) {
      where.rent = {};
      if (filters.minRent) {
        (where.rent as Record<string, unknown>).gte = filters.minRent;
      }
      if (filters.maxRent) {
        (where.rent as Record<string, unknown>).lte = filters.maxRent;
      }
    }

    if (filters.layout) {
      where.layout = filters.layout;
    }

    if (filters.area) {
      where.address = { contains: filters.area };
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return properties.map((p) => parseProperty(p as unknown as Record<string, unknown>));
  }

  async findById(id: string, userId: string, isAdmin: boolean) {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
        deals: {
          include: {
            customer: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!property) {
      throw new AppError(404, '物件が見つかりません');
    }

    if (!isAdmin && property.userId !== userId) {
      throw new AppError(403, 'この物件へのアクセス権限がありません');
    }

    return parseProperty(property as unknown as Record<string, unknown>);
  }

  async create(
    data: {
      name: string;
      address: string;
      rent: number;
      deposit: number;
      keyMoney: number;
      layout: string;
      area: number;
      floor: number;
      builtYear: number;
      nearestStation: string;
      walkMinutes: number;
      features: string[];
      status?: PropertyStatus;
      images?: string[];
      recommendation?: string;
      notes?: string;
    },
    userId: string
  ) {
    const property = await prisma.property.create({
      data: {
        ...data,
        features: JSON.stringify(data.features),
        images: JSON.stringify(data.images || []),
        userId,
      },
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return parseProperty(property as unknown as Record<string, unknown>);
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      address: string;
      rent: number;
      deposit: number;
      keyMoney: number;
      layout: string;
      area: number;
      floor: number;
      builtYear: number;
      nearestStation: string;
      walkMinutes: number;
      features: string[];
      status: PropertyStatus;
      images: string[];
      recommendation: string;
      notes: string;
    }>,
    userId: string,
    isAdmin: boolean
  ) {
    const existing = await prisma.property.findUnique({ where: { id } });

    if (!existing) {
      throw new AppError(404, '物件が見つかりません');
    }

    if (!isAdmin && existing.userId !== userId) {
      throw new AppError(403, 'この物件を編集する権限がありません');
    }

    const updateData: Record<string, unknown> = { ...data };
    if (data.features) {
      updateData.features = JSON.stringify(data.features);
    }
    if (data.images) {
      updateData.images = JSON.stringify(data.images);
    }

    const property = await prisma.property.update({
      where: { id },
      data: updateData,
      include: {
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    return parseProperty(property as unknown as Record<string, unknown>);
  }

  async delete(id: string, userId: string, isAdmin: boolean) {
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property) {
      throw new AppError(404, '物件が見つかりません');
    }

    if (!isAdmin && property.userId !== userId) {
      throw new AppError(403, 'この物件を削除する権限がありません');
    }

    await prisma.property.delete({ where: { id } });
  }
}

export const propertyService = new PropertyService();
