import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: '管理者',
      role: 'ADMIN',
    },
  });

  const sales1 = await prisma.user.upsert({
    where: { email: 'sales1@example.com' },
    update: {},
    create: {
      email: 'sales1@example.com',
      password: hashedPassword,
      name: '田中太郎',
      role: 'SALES',
    },
  });

  const sales2 = await prisma.user.upsert({
    where: { email: 'sales2@example.com' },
    update: {},
    create: {
      email: 'sales2@example.com',
      password: hashedPassword,
      name: '山田花子',
      role: 'SALES',
    },
  });

  const property1 = await prisma.property.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'サンシャインマンション',
      address: '東京都渋谷区道玄坂1-1-1',
      rent: 120000,
      deposit: 120000,
      keyMoney: 120000,
      layout: '1LDK',
      area: 35.5,
      floor: 5,
      builtYear: 2015,
      nearestStation: '渋谷駅',
      walkMinutes: 5,
      features: JSON.stringify(['オートロック', 'バストイレ別', '宅配ボックス']),
      status: 'AVAILABLE',
      images: JSON.stringify(['/uploads/apartment1.jpg', '/uploads/apartment2.jpg']),
      recommendation: '渋谷駅徒歩5分の好立地！日当たり良好で収納も充実しています',
      userId: sales1.id,
    },
  });

  const property2 = await prisma.property.upsert({
    where: { id: '00000000-0000-0000-0000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000002',
      name: 'グリーンハイツ',
      address: '東京都新宿区西新宿2-2-2',
      rent: 85000,
      deposit: 85000,
      keyMoney: 0,
      layout: '1K',
      area: 25.0,
      floor: 3,
      builtYear: 2010,
      nearestStation: '新宿駅',
      walkMinutes: 8,
      features: JSON.stringify(['エアコン', 'フローリング']),
      status: 'AVAILABLE',
      images: JSON.stringify(['/uploads/apartment3.jpg', '/uploads/apartment4.jpg']),
      recommendation: '礼金なしでお得！新宿エリアでこの家賃は希少です',
      userId: sales1.id,
    },
  });

  const property3 = await prisma.property.upsert({
    where: { id: '00000000-0000-0000-0000-000000000003' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000003',
      name: 'パークサイドレジデンス',
      address: '東京都目黒区自由が丘3-3-3',
      rent: 180000,
      deposit: 360000,
      keyMoney: 180000,
      layout: '2LDK',
      area: 55.0,
      floor: 8,
      builtYear: 2020,
      nearestStation: '自由が丘駅',
      walkMinutes: 3,
      features: JSON.stringify(['オートロック', 'バストイレ別', '追い焚き', '浴室乾燥機', 'ペット可']),
      status: 'OCCUPIED',
      images: JSON.stringify(['/uploads/apartment5.jpg', '/uploads/apartment6.jpg']),
      recommendation: '築浅でペット可！自由が丘の閑静な住宅街で快適な暮らし',
      userId: sales2.id,
    },
  });

  const customer1 = await prisma.customer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000101' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000101',
      name: '鈴木一郎',
      email: 'suzuki@email.com',
      phone: '090-1234-5678',
      occupation: '会社員',
      income: 5000000,
      desiredArea: '渋谷区',
      desiredRent: 150000,
      desiredLayout: '1LDK',
      userId: sales1.id,
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000102' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000102',
      name: '佐藤美咲',
      email: 'sato@email.com',
      phone: '080-9876-5432',
      occupation: 'フリーランス',
      income: 4000000,
      desiredArea: '新宿区',
      desiredRent: 100000,
      desiredLayout: '1K',
      userId: sales1.id,
    },
  });

  await prisma.deal.upsert({
    where: { id: '00000000-0000-0000-0000-000000000201' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000201',
      propertyId: property1.id,
      customerId: customer1.id,
      status: 'VIEWING',
      viewingDate: new Date('2024-02-15T14:00:00'),
      notes: '週末の内見希望',
      userId: sales1.id,
    },
  });

  await prisma.deal.upsert({
    where: { id: '00000000-0000-0000-0000-000000000202' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000202',
      propertyId: property2.id,
      customerId: customer2.id,
      status: 'INQUIRY',
      notes: '家賃交渉希望',
      userId: sales1.id,
    },
  });

  await prisma.deal.upsert({
    where: { id: '00000000-0000-0000-0000-000000000203' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000203',
      propertyId: property3.id,
      customerId: customer1.id,
      status: 'CONTRACT',
      notes: '契約完了',
      userId: sales2.id,
    },
  });

  console.log('Seed data created successfully');
  console.log('Admin user:', admin.email);
  console.log('Sales users:', sales1.email, sales2.email);
  console.log('Password for all users: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
