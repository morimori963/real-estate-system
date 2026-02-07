import { useQuery } from '@tanstack/react-query';
import { Building2, Users, Briefcase, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader } from '../components/Card';
import { DealStatusBadge } from '../components/Badge';
import { propertiesApi } from '../api/properties';
import { customersApi } from '../api/customers';
import { dealsApi } from '../api/deals';
import { reportsApi } from '../api/reports';

export function DashboardPage() {
  const { data: properties } = useQuery({
    queryKey: ['properties'],
    queryFn: () => propertiesApi.getAll(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.getAll(),
  });

  const { data: deals } = useQuery({
    queryKey: ['deals'],
    queryFn: () => dealsApi.getAll(),
  });

  const { data: occupancy } = useQuery({
    queryKey: ['occupancy'],
    queryFn: () => reportsApi.getPropertyOccupancy(),
  });

  const stats = [
    {
      label: '物件数',
      value: properties?.length ?? 0,
      icon: Building2,
      color: 'bg-blue-500',
    },
    {
      label: '顧客数',
      value: customers?.length ?? 0,
      icon: Users,
      color: 'bg-green-500',
    },
    {
      label: '進行中案件',
      value: deals?.filter((d) => !['CONTRACT', 'CANCELED'].includes(d.status)).length ?? 0,
      icon: Briefcase,
      color: 'bg-yellow-500',
    },
    {
      label: '稼働率',
      value: `${occupancy?.occupancyRate ?? 0}%`,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
  ];

  const recentDeals = deals?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="text-white" size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">最新の案件</h2>
          </CardHeader>
          <CardContent>
            {recentDeals.length === 0 ? (
              <p className="text-gray-500 text-center py-4">案件がありません</p>
            ) : (
              <div className="space-y-4">
                {recentDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{deal.property.name}</p>
                      <p className="text-sm text-gray-500">{deal.customer.name}</p>
                    </div>
                    <DealStatusBadge status={deal.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">物件状況</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">空室</span>
                <span className="font-semibold text-green-600">
                  {occupancy?.available ?? 0}件
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">予約中</span>
                <span className="font-semibold text-yellow-600">
                  {occupancy?.reserved ?? 0}件
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">入居中</span>
                <span className="font-semibold text-blue-600">
                  {occupancy?.occupied ?? 0}件
                </span>
              </div>
              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">合計</span>
                  <span className="font-bold text-gray-900">
                    {occupancy?.total ?? 0}件
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
