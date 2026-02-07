import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, Eye, Sparkles } from 'lucide-react';
import { customersApi } from '../api/customers';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Card, CardContent, CardHeader } from '../components/Card';
import { Modal } from '../components/Modal';
import type { Customer, Property } from '../types';

const layoutOptions = ['', '1R', '1K', '1DK', '1LDK', '2K', '2DK', '2LDK', '3LDK'];

const initialFormData = {
  name: '',
  email: '',
  phone: '',
  occupation: '',
  income: undefined as number | undefined,
  desiredArea: '',
  desiredRent: undefined as number | undefined,
  desiredLayout: '',
  moveInDate: '',
  notes: '',
};

export function CustomersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [matchingProperties, setMatchingProperties] = useState<Property[]>([]);
  const [formData, setFormData] = useState(initialFormData);

  const { data: customers, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: customersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Customer> }) =>
      customersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: customersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData({
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone,
        occupation: customer.occupation || '',
        income: customer.income,
        desiredArea: customer.desiredArea || '',
        desiredRent: customer.desiredRent,
        desiredLayout: customer.desiredLayout || '',
        moveInDate: customer.moveInDate ? customer.moveInDate.split('T')[0] : '',
        notes: customer.notes || '',
      });
    } else {
      setEditingCustomer(null);
      setFormData(initialFormData);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(null);
    setFormData(initialFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      email: formData.email || undefined,
      occupation: formData.occupation || undefined,
      desiredArea: formData.desiredArea || undefined,
      desiredLayout: formData.desiredLayout || undefined,
      moveInDate: formData.moveInDate ? new Date(formData.moveInDate).toISOString() : undefined,
      notes: formData.notes || undefined,
    };

    if (editingCustomer) {
      updateMutation.mutate({ id: editingCustomer.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('この顧客を削除しますか？')) {
      deleteMutation.mutate(id);
    }
  };

  const handleFindMatches = async (customer: Customer) => {
    const matches = await customersApi.getMatches(customer.id);
    setMatchingProperties(matches);
    setSelectedCustomer(customer);
    setIsMatchModalOpen(true);
  };

  const filteredCustomers = customers?.filter((c) =>
    c.name.includes(searchQuery) || c.phone.includes(searchQuery)
  );

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' }).format(value);

  if (isLoading) {
    return <div className="flex justify-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">顧客管理</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={20} className="mr-2" />
          顧客を追加
        </Button>
      </div>

      <Card>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="名前・電話番号で検索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-lg shadow">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">名前</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">電話番号</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">希望エリア</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">希望賃料</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">希望間取り</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredCustomers?.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="font-medium text-gray-900">{customer.name}</div>
                  {customer.email && (
                    <div className="text-sm text-gray-500">{customer.email}</div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {customer.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {customer.desiredArea || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {customer.desiredRent ? `${formatCurrency(customer.desiredRent)}以下` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {customer.desiredLayout || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedCustomer(customer);
                        setIsDetailModalOpen(true);
                      }}
                      title="詳細"
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleFindMatches(customer)}
                      title="マッチング"
                    >
                      <Sparkles size={16} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenModal(customer)}
                      title="編集"
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(customer.id)}
                      title="削除"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingCustomer ? '顧客を編集' : '顧客を追加'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="名前"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="メールアドレス"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="電話番号"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="職業"
              value={formData.occupation}
              onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
            />
            <Input
              label="年収"
              type="number"
              value={formData.income ?? ''}
              onChange={(e) =>
                setFormData({ ...formData, income: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="希望エリア"
              value={formData.desiredArea}
              onChange={(e) => setFormData({ ...formData, desiredArea: e.target.value })}
            />
            <Input
              label="希望賃料上限"
              type="number"
              value={formData.desiredRent ?? ''}
              onChange={(e) =>
                setFormData({ ...formData, desiredRent: e.target.value ? Number(e.target.value) : undefined })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">希望間取り</label>
              <select
                value={formData.desiredLayout}
                onChange={(e) => setFormData({ ...formData, desiredLayout: e.target.value })}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {layoutOptions.map((layout) => (
                  <option key={layout} value={layout}>
                    {layout || '選択してください'}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="入居希望日"
              type="date"
              value={formData.moveInDate}
              onChange={(e) => setFormData({ ...formData, moveInDate: e.target.value })}
            />
          </div>
          <Input
            label="備考"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              キャンセル
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingCustomer ? '更新' : '作成'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="顧客詳細"
      >
        {selectedCustomer && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold">{selectedCustomer.name}</h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">メールアドレス</span>
                <p>{selectedCustomer.email || '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">電話番号</span>
                <p>{selectedCustomer.phone}</p>
              </div>
              <div>
                <span className="text-gray-500">職業</span>
                <p>{selectedCustomer.occupation || '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">年収</span>
                <p>{selectedCustomer.income ? formatCurrency(selectedCustomer.income) : '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">希望エリア</span>
                <p>{selectedCustomer.desiredArea || '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">希望賃料</span>
                <p>{selectedCustomer.desiredRent ? `${formatCurrency(selectedCustomer.desiredRent)}以下` : '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">希望間取り</span>
                <p>{selectedCustomer.desiredLayout || '-'}</p>
              </div>
              <div>
                <span className="text-gray-500">入居希望日</span>
                <p>
                  {selectedCustomer.moveInDate
                    ? new Date(selectedCustomer.moveInDate).toLocaleDateString('ja-JP')
                    : '-'}
                </p>
              </div>
            </div>
            {selectedCustomer.notes && (
              <div>
                <span className="text-gray-500 text-sm">備考</span>
                <p className="mt-1">{selectedCustomer.notes}</p>
              </div>
            )}
            <div className="text-xs text-gray-400">
              担当: {selectedCustomer.createdBy.name}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isMatchModalOpen}
        onClose={() => setIsMatchModalOpen(false)}
        title={`${selectedCustomer?.name}様への物件マッチング`}
      >
        {matchingProperties.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            条件に合う物件が見つかりませんでした
          </p>
        ) : (
          <div className="space-y-4">
            {matchingProperties.map((property) => (
              <Card key={property.id}>
                <CardContent className="space-y-2">
                  <h4 className="font-semibold">{property.name}</h4>
                  <p className="text-sm text-gray-600">{property.address}</p>
                  <p className="text-lg font-bold text-blue-600">
                    {formatCurrency(property.rent)}/月
                  </p>
                  <p className="text-sm text-gray-500">
                    {property.layout} / {property.area}m² / {property.nearestStation}駅 徒歩{property.walkMinutes}分
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
