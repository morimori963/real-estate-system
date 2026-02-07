import { prisma } from '../utils/prisma.js';

export class ReportService {
  async getMonthlyReport(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const deals = await prisma.deal.findMany({
      where: {
        updatedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        property: true,
      },
    });

    const contracts = deals.filter((d) => d.status === 'CONTRACT');
    const totalRent = contracts.reduce((sum, d) => sum + d.property.rent, 0);

    const statusCounts = deals.reduce(
      (acc, d) => {
        acc[d.status] = (acc[d.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      period: { year, month },
      totalDeals: deals.length,
      contracts: contracts.length,
      totalRent,
      statusBreakdown: statusCounts,
    };
  }

  async getSalesPerformance(year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const deals = await prisma.deal.findMany({
      where: {
        status: 'CONTRACT',
        updatedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        property: true,
        createdBy: {
          select: { id: true, name: true },
        },
      },
    });

    const performance = deals.reduce(
      (acc, deal) => {
        const userId = deal.createdBy.id;
        if (!acc[userId]) {
          acc[userId] = {
            userId,
            userName: deal.createdBy.name,
            contracts: 0,
            totalRent: 0,
          };
        }
        acc[userId].contracts += 1;
        acc[userId].totalRent += deal.property.rent;
        return acc;
      },
      {} as Record<string, { userId: string; userName: string; contracts: number; totalRent: number }>
    );

    return {
      period: { year, month },
      salesPerformance: Object.values(performance).sort((a, b) => b.contracts - a.contracts),
    };
  }

  async getPropertyOccupancy() {
    const properties = await prisma.property.findMany();

    const total = properties.length;
    const available = properties.filter((p) => p.status === 'AVAILABLE').length;
    const reserved = properties.filter((p) => p.status === 'RESERVED').length;
    const occupied = properties.filter((p) => p.status === 'OCCUPIED').length;

    return {
      total,
      available,
      reserved,
      occupied,
      occupancyRate: total > 0 ? ((occupied / total) * 100).toFixed(1) : '0',
    };
  }
}

export const reportService = new ReportService();
