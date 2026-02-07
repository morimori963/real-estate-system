export type Role = 'ADMIN' | 'SALES';
export type PropertyStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED';
export type DealStatus = 'INQUIRY' | 'VIEWING' | 'VIEWED' | 'APPLICATION' | 'SCREENING' | 'APPROVED' | 'CONTRACT' | 'CANCELED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Property {
  id: string;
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
  recommendation?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  createdBy: { id: string; name: string };
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone: string;
  occupation?: string;
  income?: number;
  desiredArea?: string;
  desiredRent?: number;
  desiredLayout?: string;
  moveInDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  createdBy: { id: string; name: string };
  deals?: Deal[];
}

export interface Deal {
  id: string;
  propertyId: string;
  customerId: string;
  status: DealStatus;
  viewingDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  property: Pick<Property, 'id' | 'name' | 'address' | 'rent'>;
  customer: Pick<Customer, 'id' | 'name' | 'phone'>;
  createdBy: { id: string; name: string };
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface MonthlyReport {
  period: { year: number; month: number };
  totalDeals: number;
  contracts: number;
  totalRent: number;
  statusBreakdown: Record<string, number>;
}

export interface SalesPerformance {
  period: { year: number; month: number };
  salesPerformance: Array<{
    userId: string;
    userName: string;
    contracts: number;
    totalRent: number;
  }>;
}

export interface PropertyOccupancy {
  total: number;
  available: number;
  reserved: number;
  occupied: number;
  occupancyRate: string;
}
