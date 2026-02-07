<div align="center">

# 住まいの窓口 | Real Estate Management System

**不動産物件管理システム**

A modern property management system with a warm, Japanese-inspired UI design

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

</div>

---

## 日本語 | Japanese

### 概要

「住まいの窓口」は、不動産会社向けの物件管理システムです。**東京下町の温かみある不動産屋**をイメージした和モダンなデザインで、物件・顧客・案件を一元管理できます。

### デザインコンセプト

- **和モダンUI**: 温かみのあるストーングレーを基調とした落ち着いたデザイン
- **おすすめポイント機能**: 物件ごとの魅力を伝える手書き風タグ
- **スタンプ風バッジ**: 「内見予約」「成約」など、日本の不動産らしい視覚的表現
- **カンバンボード**: 案件進捗を一目で把握できる直感的なUI

### 主な機能

| 機能 | 説明 |
|------|------|
| **物件管理** | 物件情報のCRUD、画像アップロード、おすすめポイント表示 |
| **顧客管理** | 顧客情報・希望条件の管理、マッチング機能 |
| **案件管理** | カンバンボード形式での進捗管理（8段階ステータス） |
| **レポート** | 月間成約数・営業実績・物件稼働率のグラフ表示 |
| **認証** | JWT認証、ロールベースアクセス制御（管理者/営業） |

### 技術スタック

```
Frontend:  React 18 + TypeScript + Vite + Tailwind CSS
Backend:   Node.js + Express + TypeScript
Database:  SQLite (dev) / PostgreSQL (prod)
ORM:       Prisma
State:     TanStack Query + Zustand
Auth:      JWT (Access + Refresh Token)
```

---

## English

### Overview

"Sumai no Madoguchi" (住まいの窓口) is a property management system for real estate companies. Designed with a **warm, Tokyo-downtown real estate agency** aesthetic, it features a modern Japanese-inspired UI for managing properties, customers, and deals.

### Design Concept

- **Japanese Modern UI**: Warm stone-gray tones with a calm, professional aesthetic
- **Recommendation Tags**: Handwritten-style tags to highlight property features
- **Stamp-style Badges**: Visual indicators like "Viewing Reserved" and "Contracted"
- **Kanban Board**: Intuitive deal progress tracking at a glance

### Key Features

| Feature | Description |
|---------|-------------|
| **Property Management** | CRUD operations, image uploads, recommendation highlights |
| **Customer Management** | Customer info, preferences, and auto-matching |
| **Deal Management** | Kanban-style progress tracking (8 status stages) |
| **Reports** | Monthly contracts, sales performance, occupancy rates |
| **Authentication** | JWT auth with role-based access (Admin/Sales) |

### Tech Stack

```
Frontend:  React 18 + TypeScript + Vite + Tailwind CSS
Backend:   Node.js + Express + TypeScript
Database:  SQLite (dev) / PostgreSQL (prod)
ORM:       Prisma
State:     TanStack Query + Zustand
Auth:      JWT (Access + Refresh Token)
```

---

## Screenshots | スクリーンショット

<details>
<summary>Click to expand | クリックで展開</summary>

### Login | ログイン
![Login](docs/screenshots/login.png)

### Dashboard | ダッシュボード
![Dashboard](docs/screenshots/dashboard.png)

### Properties | 物件管理
![Properties](docs/screenshots/properties.png)

### Deals (Kanban) | 案件管理
![Deals](docs/screenshots/deals.png)

### Reports | レポート
![Reports](docs/screenshots/reports.png)

</details>

---

## Getting Started | セットアップ

### Prerequisites | 前提条件

- Node.js 18+

### Installation | インストール

```bash
# Clone the repository
git clone https://github.com/your-username/real-estate-system.git
cd real-estate-system

# Install dependencies
npm install

# Setup database
cd packages/backend
cp .env.example .env
npx prisma db push
npx tsx prisma/seed.ts

# Start development servers
cd ../..
npm run dev
```

### Access | アクセス

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Test Users | テストユーザー

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password123 |
| Sales | sales1@example.com | password123 |
| Sales | sales2@example.com | password123 |

---

## Project Structure | プロジェクト構成

```
real-estate-system/
├── packages/
│   ├── frontend/           # React Application
│   │   ├── src/
│   │   │   ├── components/ # UI Components
│   │   │   ├── pages/      # Page Components
│   │   │   ├── api/        # API Client
│   │   │   ├── stores/     # Zustand Stores
│   │   │   └── types/      # TypeScript Types
│   │   └── package.json
│   │
│   └── backend/            # Express API Server
│       ├── src/
│       │   ├── routes/     # API Routes
│       │   ├── controllers/# Controllers
│       │   ├── services/   # Business Logic
│       │   ├── middleware/ # Middleware
│       │   └── utils/      # Utilities
│       ├── prisma/         # Database Schema
│       └── package.json
│
├── docs/                   # Documentation
├── package.json            # Root (Workspaces)
└── README.md
```

---

## API Endpoints | APIエンドポイント

<details>
<summary>Click to expand | クリックで展開</summary>

### Authentication | 認証
```
POST   /api/auth/login      # Login
POST   /api/auth/refresh    # Refresh token
POST   /api/auth/logout     # Logout
```

### Properties | 物件
```
GET    /api/properties      # List all
GET    /api/properties/:id  # Get by ID
POST   /api/properties      # Create
PATCH  /api/properties/:id  # Update
DELETE /api/properties/:id  # Delete
```

### Customers | 顧客
```
GET    /api/customers            # List all
GET    /api/customers/:id        # Get by ID
POST   /api/customers            # Create
PATCH  /api/customers/:id        # Update
DELETE /api/customers/:id        # Delete
GET    /api/customers/:id/matches # Get matching properties
```

### Deals | 案件
```
GET    /api/deals           # List all
GET    /api/deals/:id       # Get by ID
POST   /api/deals           # Create
PATCH  /api/deals/:id       # Update
DELETE /api/deals/:id       # Delete
```

### Reports | レポート
```
GET    /api/reports/monthly             # Monthly report
GET    /api/reports/sales-performance   # Sales performance
GET    /api/reports/property-occupancy  # Occupancy rate
```

### Upload | アップロード
```
POST   /api/upload          # Upload image
```

</details>

---

## Environment Variables | 環境変数

Create `.env` file in `packages/backend/`:

```env
# Database
DATABASE_URL="file:./dev.db"

# JWT Secrets (Change in production!)
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"

# Server
PORT=3000
```

---

## License | ライセンス

MIT License

---

<div align="center">

**Made with ❤️ for Real Estate Professionals**

*不動産のプロフェッショナルのために*

</div>
