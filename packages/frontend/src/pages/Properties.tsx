import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, Eye, MapPin, Train, Upload, X, Image as ImageIcon } from 'lucide-react';
import { propertiesApi } from '../api/properties';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Modal } from '../components/Modal';
import { PropertyStatusBadge } from '../components/Badge';
import type { Property, PropertyStatus } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const statusOptions = [
  { value: '', label: 'すべて' },
  { value: 'AVAILABLE', label: '空室' },
  { value: 'RESERVED', label: '予約中' },
  { value: 'OCCUPIED', label: '入居中' },
];

const layoutOptions = [
  { value: '', label: '選択してください' },
  { value: '1R', label: '1R' },
  { value: '1K', label: '1K' },
  { value: '1DK', label: '1DK' },
  { value: '1LDK', label: '1LDK' },
  { value: '2K', label: '2K' },
  { value: '2DK', label: '2DK' },
  { value: '2LDK', label: '2LDK' },
  { value: '3LDK', label: '3LDK' },
];

const statusFormOptions = [
  { value: 'AVAILABLE', label: '空室' },
  { value: 'RESERVED', label: '予約中' },
  { value: 'OCCUPIED', label: '入居中' },
];

const initialFormData = {
  name: '',
  address: '',
  rent: 0,
  deposit: 0,
  keyMoney: 0,
  layout: '1K',
  area: 0,
  floor: 1,
  builtYear: new Date().getFullYear(),
  nearestStation: '',
  walkMinutes: 0,
  features: [] as string[],
  images: [] as string[],
  status: 'AVAILABLE' as PropertyStatus,
  recommendation: '',
  notes: '',
};

export function PropertiesPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [formData, setFormData] = useState(initialFormData);
  const [featureInput, setFeatureInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: properties, isLoading } = useQuery({
    queryKey: ['properties', statusFilter],
    queryFn: () => propertiesApi.getAll(statusFilter ? { status: statusFilter as PropertyStatus } : undefined),
  });

  const createMutation = useMutation({
    mutationFn: propertiesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Property> }) =>
      propertiesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: propertiesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });

  const handleOpenModal = (property?: Property) => {
    if (property) {
      setEditingProperty(property);
      setFormData({
        name: property.name,
        address: property.address,
        rent: property.rent,
        deposit: property.deposit,
        keyMoney: property.keyMoney,
        layout: property.layout,
        area: property.area,
        floor: property.floor,
        builtYear: property.builtYear,
        nearestStation: property.nearestStation,
        walkMinutes: property.walkMinutes,
        features: property.features,
        images: property.images || [],
        status: property.status,
        recommendation: property.recommendation || '',
        notes: property.notes || '',
      });
    } else {
      setEditingProperty(null);
      setFormData(initialFormData);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProperty(null);
    setFormData(initialFormData);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProperty) {
      updateMutation.mutate({ id: editingProperty.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = Array.from(files).map((file) =>
        propertiesApi.uploadImage(file)
      );
      const results = await Promise.all(uploadPromises);
      setFormData({
        ...formData,
        images: [...formData.images, ...results.map((r) => r.url)],
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('画像のアップロードに失敗しました');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('この物件を削除しますか？')) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddFeature = () => {
    if (featureInput.trim()) {
      setFormData({
        ...formData,
        features: [...formData.features, featureInput.trim()],
      });
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (index: number) => {
    setFormData({
      ...formData,
      features: formData.features.filter((_, i) => i !== index),
    });
  };

  const filteredProperties = properties?.filter((p) =>
    p.name.includes(searchQuery) || p.address.includes(searchQuery)
  );

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('ja-JP').format(value);

  if (isLoading) {
    return <div className="flex justify-center py-8 text-stone-600">読み込み中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-800">物件管理</h1>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={20} className="mr-2" />
          新規物件登録
        </Button>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200 flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400" size={20} />
            <Input
              placeholder="物件名・住所で検索"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select
          options={statusOptions}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-40"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProperties?.map((property) => (
          <div key={property.id} className="card-property overflow-hidden">
            {/* 物件画像 */}
            {property.images && property.images.length > 0 ? (
              <div className="aspect-video bg-stone-100 relative overflow-hidden">
                <img
                  src={`${API_URL}${property.images[0]}`}
                  alt={property.name}
                  className="w-full h-full object-cover"
                />
                {property.images.length > 1 && (
                  <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                    +{property.images.length - 1}枚
                  </span>
                )}
              </div>
            ) : (
              <div className="aspect-video bg-stone-100 flex items-center justify-center">
                <ImageIcon size={48} className="text-stone-300" />
              </div>
            )}
            {/* ヘッダー */}
            <div className="px-5 py-4 border-b border-stone-100 flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-stone-800 truncate text-lg">{property.name}</h3>
                <div className="flex items-center gap-1 text-stone-500 text-sm mt-1">
                  <MapPin size={14} />
                  <span className="truncate">{property.address}</span>
                </div>
              </div>
              <PropertyStatusBadge status={property.status} />
            </div>

            {/* 価格・スペック */}
            <div className="px-5 py-4">
              <div className="price-display">
                {formatCurrency(property.rent)}<span className="price-unit">円/月</span>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
                <div className="text-center p-2 bg-stone-50 rounded-lg">
                  <div className="text-stone-500 text-xs">間取り</div>
                  <div className="font-bold text-stone-800">{property.layout}</div>
                </div>
                <div className="text-center p-2 bg-stone-50 rounded-lg">
                  <div className="text-stone-500 text-xs">面積</div>
                  <div className="font-bold text-stone-800">{property.area}m²</div>
                </div>
                <div className="text-center p-2 bg-stone-50 rounded-lg">
                  <div className="text-stone-500 text-xs">築年</div>
                  <div className="font-bold text-stone-800">{property.builtYear}年</div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-stone-600 text-sm mt-3">
                <Train size={14} />
                <span>{property.nearestStation}駅 徒歩{property.walkMinutes}分</span>
              </div>

              {/* おすすめポイント */}
              {property.recommendation && (
                <div className="recommendation-tag mt-4">
                  <div className="text-xs text-amber-700 font-medium mb-1">おすすめポイント</div>
                  <p className="text-sm text-stone-700">{property.recommendation}</p>
                </div>
              )}
            </div>

            {/* アクション */}
            <div className="px-5 py-3 bg-stone-50 border-t border-stone-100 flex justify-end gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setSelectedProperty(property);
                  setIsDetailModalOpen(true);
                }}
              >
                <Eye size={16} className="mr-1" />
                詳細
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleOpenModal(property)}>
                <Edit size={16} className="mr-1" />
                編集
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(property.id)}>
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingProperty ? '物件情報を編集' : '新規物件登録'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="物件名"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="住所"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="賃料（円）"
              type="number"
              value={formData.rent}
              onChange={(e) => setFormData({ ...formData, rent: Number(e.target.value) })}
              required
            />
            <Input
              label="敷金（円）"
              type="number"
              value={formData.deposit}
              onChange={(e) => setFormData({ ...formData, deposit: Number(e.target.value) })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="礼金（円）"
              type="number"
              value={formData.keyMoney}
              onChange={(e) => setFormData({ ...formData, keyMoney: Number(e.target.value) })}
              required
            />
            <Select
              label="間取り"
              options={layoutOptions}
              value={formData.layout}
              onChange={(e) => setFormData({ ...formData, layout: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="面積（m²）"
              type="number"
              step="0.1"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: Number(e.target.value) })}
              required
            />
            <Input
              label="階数"
              type="number"
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: Number(e.target.value) })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="築年"
              type="number"
              value={formData.builtYear}
              onChange={(e) => setFormData({ ...formData, builtYear: Number(e.target.value) })}
              required
            />
            <Select
              label="ステータス"
              options={statusFormOptions}
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as PropertyStatus })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="最寄り駅"
              value={formData.nearestStation}
              onChange={(e) => setFormData({ ...formData, nearestStation: e.target.value })}
              required
            />
            <Input
              label="徒歩（分）"
              type="number"
              value={formData.walkMinutes}
              onChange={(e) => setFormData({ ...formData, walkMinutes: Number(e.target.value) })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">設備</label>
            <div className="flex gap-2">
              <Input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                placeholder="設備を入力"
              />
              <Button type="button" variant="secondary" onClick={handleAddFeature}>
                追加
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.features.map((feature, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-stone-100 rounded-full text-sm text-stone-700"
                >
                  {feature}
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(index)}
                    className="text-stone-400 hover:text-stone-600 ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
          {/* 画像アップロード */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              物件画像
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            <div className="space-y-3">
              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {formData.images.map((url, index) => (
                    <div key={index} className="relative aspect-video bg-stone-100 rounded-lg overflow-hidden group">
                      <img
                        src={`${API_URL}${url}`}
                        alt={`物件画像 ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <Button
                type="button"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full"
              >
                <Upload size={16} className="mr-2" />
                {isUploading ? 'アップロード中...' : '画像を追加'}
              </Button>
            </div>
          </div>
          {/* おすすめポイント入力欄 */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              おすすめポイント
            </label>
            <Input
              value={formData.recommendation}
              onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
              placeholder="例：日当たり良好、駅近で通勤便利"
            />
            <p className="text-xs text-stone-500 mt-1">物件の魅力をアピールするコメントを入力</p>
          </div>
          <Input
            label="備考"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              キャンセル
            </Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingProperty ? '更新する' : '登録する'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="物件詳細"
      >
        {selectedProperty && (
          <div className="space-y-5">
            {/* 画像ギャラリー */}
            {selectedProperty.images && selectedProperty.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {selectedProperty.images.map((url, index) => (
                  <div key={index} className={`aspect-video bg-stone-100 rounded-lg overflow-hidden ${index === 0 ? 'col-span-2' : ''}`}>
                    <img
                      src={`${API_URL}${url}`}
                      alt={`${selectedProperty.name} - ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-stone-800">{selectedProperty.name}</h3>
                <p className="text-stone-500 flex items-center gap-1 mt-1">
                  <MapPin size={14} />
                  {selectedProperty.address}
                </p>
              </div>
              <PropertyStatusBadge status={selectedProperty.status} />
            </div>

            <div className="price-display">
              {formatCurrency(selectedProperty.rent)}<span className="price-unit">円/月</span>
            </div>

            {/* おすすめポイント */}
            {selectedProperty.recommendation && (
              <div className="recommendation-tag">
                <div className="text-xs text-amber-700 font-medium mb-1">おすすめポイント</div>
                <p className="text-stone-700">{selectedProperty.recommendation}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-stone-50 rounded-lg">
                <span className="text-stone-500 text-xs">敷金</span>
                <p className="font-bold text-stone-800">{formatCurrency(selectedProperty.deposit)}円</p>
              </div>
              <div className="p-3 bg-stone-50 rounded-lg">
                <span className="text-stone-500 text-xs">礼金</span>
                <p className="font-bold text-stone-800">{formatCurrency(selectedProperty.keyMoney)}円</p>
              </div>
              <div className="p-3 bg-stone-50 rounded-lg">
                <span className="text-stone-500 text-xs">間取り / 面積</span>
                <p className="font-bold text-stone-800">{selectedProperty.layout} / {selectedProperty.area}m²</p>
              </div>
              <div className="p-3 bg-stone-50 rounded-lg">
                <span className="text-stone-500 text-xs">階数 / 築年</span>
                <p className="font-bold text-stone-800">{selectedProperty.floor}階 / {selectedProperty.builtYear}年</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-stone-600">
              <Train size={16} />
              <span>{selectedProperty.nearestStation}駅 徒歩{selectedProperty.walkMinutes}分</span>
            </div>

            {selectedProperty.features.length > 0 && (
              <div>
                <span className="text-stone-500 text-sm">設備・条件</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedProperty.features.map((feature, i) => (
                    <span key={i} className="px-3 py-1 bg-stone-100 rounded-full text-sm text-stone-700">
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedProperty.notes && (
              <div>
                <span className="text-stone-500 text-sm">備考</span>
                <p className="mt-1 text-stone-700">{selectedProperty.notes}</p>
              </div>
            )}

            <div className="text-xs text-stone-400 pt-2 border-t border-stone-100">
              担当: {selectedProperty.createdBy.name}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
