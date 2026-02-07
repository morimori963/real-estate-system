import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, MoreVertical, Calendar, Phone } from 'lucide-react';
import { dealsApi } from '../api/deals';
import { propertiesApi } from '../api/properties';
import { customersApi } from '../api/customers';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Modal } from '../components/Modal';
import { DealStatusBadge } from '../components/Badge';
import type { Deal, DealStatus } from '../types';

const dealStatuses: DealStatus[] = [
  'INQUIRY',
  'VIEWING',
  'VIEWED',
  'APPLICATION',
  'SCREENING',
  'APPROVED',
  'CONTRACT',
  'CANCELED',
];

const statusLabels: Record<DealStatus, string> = {
  INQUIRY: '問い合わせ',
  VIEWING: '内見予定',
  VIEWED: '内見済み',
  APPLICATION: '申込',
  SCREENING: '審査中',
  APPROVED: '審査通過',
  CONTRACT: '契約完了',
  CANCELED: 'キャンセル',
};

const statusOptions = dealStatuses.map((status) => ({
  value: status,
  label: statusLabels[status],
}));

// スタンプバッジコンポーネント
function StampBadge({ type, children }: { type: 'viewing' | 'hot' | 'new' | 'contract'; children: React.ReactNode }) {
  const styles = {
    viewing: 'stamp-badge stamp-viewing',
    hot: 'stamp-badge stamp-hot',
    new: 'stamp-badge stamp-new',
    contract: 'stamp-badge stamp-contract',
  };

  return (
    <span className={`${styles[type]} px-2 py-1 text-xs inline-block`}>
      {children}
    </span>
  );
}

export function DealsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [formData, setFormData] = useState({
    propertyId: '',
    customerId: '',
    status: 'INQUIRY' as DealStatus,
    viewingDate: '',
    notes: '',
  });

  const { data: deals } = useQuery({
    queryKey: ['deals'],
    queryFn: () => dealsApi.getAll(),
  });

  const { data: properties } = useQuery({
    queryKey: ['properties'],
    queryFn: () => propertiesApi.getAll(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: dealsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setIsModalOpen(false);
      setFormData({
        propertyId: '',
        customerId: '',
        status: 'INQUIRY',
        viewingDate: '',
        notes: '',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Deal> }) =>
      dealsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      viewingDate: formData.viewingDate || undefined,
      notes: formData.notes || undefined,
    });
  };

  const handleStatusChange = (dealId: string, newStatus: DealStatus) => {
    updateMutation.mutate({ id: dealId, data: { status: newStatus } });
  };

  const getDealsByStatus = (status: DealStatus) => {
    return deals?.filter((deal) => deal.status === status) ?? [];
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('ja-JP').format(value);

  const propertyOptions = [
    { value: '', label: '選択してください' },
    ...(properties?.map((p) => ({ value: p.id, label: `${p.name} (${formatCurrency(p.rent)}円)` })) ?? []),
  ];

  const customerOptions = [
    { value: '', label: '選択してください' },
    ...(customers?.map((c) => ({ value: c.id, label: `${c.name} (${c.phone})` })) ?? []),
  ];

  // カラムの背景色
  const getColumnStyle = (status: DealStatus) => {
    const styles: Record<DealStatus, string> = {
      INQUIRY: 'bg-slate-100',
      VIEWING: 'bg-blue-50',
      VIEWED: 'bg-sky-50',
      APPLICATION: 'bg-amber-50',
      SCREENING: 'bg-purple-50',
      APPROVED: 'bg-emerald-50',
      CONTRACT: 'bg-green-50',
      CANCELED: 'bg-stone-100',
    };
    return styles[status];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-800">案件管理</h1>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus size={20} className="mr-2" />
          新規案件登録
        </Button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {dealStatuses.map((status) => {
          const statusDeals = getDealsByStatus(status);
          return (
            <div
              key={status}
              className={`kanban-column flex-shrink-0 w-72 ${getColumnStyle(status)}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-stone-700">{statusLabels[status]}</h3>
                <span className="text-sm bg-white px-2 py-0.5 rounded-full text-stone-600 font-medium shadow-sm">
                  {statusDeals.length}
                </span>
              </div>
              <div className="space-y-3">
                {statusDeals.map((deal) => {
                  const isNew = new Date(deal.createdAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;
                  const hasViewing = deal.viewingDate && deal.status === 'VIEWING';

                  return (
                    <div
                      key={deal.id}
                      className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedDeal(deal);
                        setIsDetailModalOpen(true);
                      }}
                    >
                      <div className="p-4 relative">
                        {/* スタンプ風バッジ */}
                        <div className="absolute -top-1 -right-1 flex flex-col gap-1">
                          {hasViewing && (
                            <StampBadge type="viewing">内見予約</StampBadge>
                          )}
                          {deal.status === 'APPLICATION' && (
                            <StampBadge type="hot">申込中</StampBadge>
                          )}
                          {deal.status === 'CONTRACT' && (
                            <StampBadge type="contract">成約</StampBadge>
                          )}
                          {isNew && deal.status === 'INQUIRY' && (
                            <StampBadge type="new">NEW</StampBadge>
                          )}
                        </div>

                        <div className="pr-16">
                          <p className="font-bold text-stone-800 truncate">
                            {deal.property.name}
                          </p>
                          <p className="text-sm text-stone-500 truncate mt-1">
                            {deal.customer.name} 様
                          </p>
                          <p className="text-lg font-bold text-rose-600 mt-2">
                            {formatCurrency(deal.property.rent)}<span className="text-xs font-normal text-stone-500">円</span>
                          </p>
                          {deal.viewingDate && (
                            <p className="text-xs text-stone-500 mt-2 flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(deal.viewingDate).toLocaleDateString('ja-JP')}
                            </p>
                          )}
                        </div>

                        <button
                          className="absolute bottom-3 right-3 p-1.5 hover:bg-stone-100 rounded-lg"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDeal(deal);
                            setIsDetailModalOpen(true);
                          }}
                        >
                          <MoreVertical size={16} className="text-stone-400" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="新規案件登録"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="物件"
            options={propertyOptions}
            value={formData.propertyId}
            onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
            required
          />
          <Select
            label="お客様"
            options={customerOptions}
            value={formData.customerId}
            onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
            required
          />
          <Select
            label="ステータス"
            options={statusOptions}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as DealStatus })}
          />
          <Input
            label="内見日時"
            type="datetime-local"
            value={formData.viewingDate}
            onChange={(e) => setFormData({ ...formData, viewingDate: e.target.value })}
          />
          <Input
            label="備考"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              キャンセル
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              登録する
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="案件詳細"
      >
        {selectedDeal && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <DealStatusBadge status={selectedDeal.status} />
              {selectedDeal.viewingDate && selectedDeal.status === 'VIEWING' && (
                <StampBadge type="viewing">内見予約</StampBadge>
              )}
            </div>

            {/* 物件情報 */}
            <div className="bg-stone-50 rounded-xl p-4">
              <div className="text-xs text-stone-500 mb-2">物件情報</div>
              <p className="font-bold text-stone-800 text-lg">{selectedDeal.property.name}</p>
              <p className="text-sm text-stone-500 mt-1">{selectedDeal.property.address}</p>
              <p className="text-xl font-bold text-rose-600 mt-2">
                {formatCurrency(selectedDeal.property.rent)}<span className="text-sm font-normal text-stone-500">円/月</span>
              </p>
            </div>

            {/* お客様情報 */}
            <div className="bg-stone-50 rounded-xl p-4">
              <div className="text-xs text-stone-500 mb-2">お客様情報</div>
              <p className="font-bold text-stone-800 text-lg">{selectedDeal.customer.name} 様</p>
              <p className="text-sm text-stone-500 mt-1 flex items-center gap-1">
                <Phone size={14} />
                {selectedDeal.customer.phone}
              </p>
            </div>

            {selectedDeal.viewingDate && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="text-xs text-blue-600 mb-1">内見日時</div>
                <p className="text-stone-800 font-bold flex items-center gap-2">
                  <Calendar size={16} />
                  {new Date(selectedDeal.viewingDate).toLocaleString('ja-JP')}
                </p>
              </div>
            )}

            {selectedDeal.notes && (
              <div>
                <span className="text-stone-500 text-sm">備考</span>
                <p className="text-stone-700 mt-1">{selectedDeal.notes}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                ステータス変更
              </label>
              <Select
                options={statusOptions}
                value={selectedDeal.status}
                onChange={(e) => {
                  handleStatusChange(selectedDeal.id, e.target.value as DealStatus);
                  setSelectedDeal({ ...selectedDeal, status: e.target.value as DealStatus });
                }}
              />
            </div>

            <div className="text-xs text-stone-400 pt-3 border-t border-stone-200">
              担当: {selectedDeal.createdBy.name}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
