import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { reportsApi } from '../api/reports';
import { Card, CardContent, CardHeader } from '../components/Card';
import { Select } from '../components/Select';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const statusLabels: Record<string, string> = {
  INQUIRY: '問い合わせ',
  VIEWING: '内見予定',
  VIEWED: '内見済み',
  APPLICATION: '申込',
  SCREENING: '審査中',
  APPROVED: '審査通過',
  CONTRACT: '契約完了',
  CANCELED: 'キャンセル',
};

export function ReportsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const { data: monthly } = useQuery({
    queryKey: ['reports', 'monthly', year, month],
    queryFn: () => reportsApi.getMonthly(year, month),
  });

  const { data: salesPerformance } = useQuery({
    queryKey: ['reports', 'sales-performance', year, month],
    queryFn: () => reportsApi.getSalesPerformance(year, month),
  });

  const { data: occupancy } = useQuery({
    queryKey: ['reports', 'occupancy'],
    queryFn: () => reportsApi.getPropertyOccupancy(),
  });

  const yearOptions = Array.from({ length: 5 }, (_, i) => ({
    value: String(now.getFullYear() - i),
    label: `${now.getFullYear() - i}年`,
  }));

  const monthOptions = Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: `${i + 1}月`,
  }));

  const statusChartData = monthly
    ? Object.entries(monthly.statusBreakdown).map(([key, value]) => ({
        name: statusLabels[key] || key,
        value,
      }))
    : [];

  const occupancyChartData = occupancy
    ? [
        { name: '空室', value: occupancy.available },
        { name: '予約中', value: occupancy.reserved },
        { name: '入居中', value: occupancy.occupied },
      ]
    : [];

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(value);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">レポート</h1>
        <div className="flex gap-2">
          <Select
            options={yearOptions}
            value={String(year)}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-28"
          />
          <Select
            options={monthOptions}
            value={String(month)}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="w-24"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="text-center py-6">
            <p className="text-sm text-gray-500">案件数</p>
            <p className="text-3xl font-bold text-gray-900">{monthly?.totalDeals ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <p className="text-sm text-gray-500">成約数</p>
            <p className="text-3xl font-bold text-green-600">{monthly?.contracts ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="text-center py-6">
            <p className="text-sm text-gray-500">成約賃料合計</p>
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(monthly?.totalRent ?? 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">営業担当別実績</h2>
          </CardHeader>
          <CardContent>
            {salesPerformance?.salesPerformance.length === 0 ? (
              <p className="text-gray-500 text-center py-8">データがありません</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesPerformance?.salesPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="userName" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number, name: string) =>
                        name === 'totalRent' ? formatCurrency(value) : value
                      }
                    />
                    <Bar dataKey="contracts" name="成約数" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">案件ステータス内訳</h2>
          </CardHeader>
          <CardContent>
            {statusChartData.length === 0 ? (
              <p className="text-gray-500 text-center py-8">データがありません</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {statusChartData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-gray-900">物件稼働状況</h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    <Cell fill="#10B981" />
                    <Cell fill="#F59E0B" />
                    <Cell fill="#3B82F6" />
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col justify-center space-y-4">
              <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                <span className="text-green-700">空室</span>
                <span className="text-2xl font-bold text-green-700">
                  {occupancy?.available ?? 0}件
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg">
                <span className="text-yellow-700">予約中</span>
                <span className="text-2xl font-bold text-yellow-700">
                  {occupancy?.reserved ?? 0}件
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                <span className="text-blue-700">入居中</span>
                <span className="text-2xl font-bold text-blue-700">
                  {occupancy?.occupied ?? 0}件
                </span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg">
                <span className="text-gray-700 font-medium">稼働率</span>
                <span className="text-2xl font-bold text-gray-900">
                  {occupancy?.occupancyRate ?? 0}%
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
