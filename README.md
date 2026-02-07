<div align="center">

# 住まいの窓口 | Real Estate Management System

**不動産業務を効率化する、モダンな物件管理システム**

*A modern property management system with warm, Japanese-inspired UI*

<br>

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React_18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<br>

![Dashboard](docs/screenshots/dashboard.png)

</div>

---

## Overview | 概要

「住まいの窓口」は、不動産会社向けの**オールインワン物件管理システム**です。

物件・顧客・案件の情報を一元管理し、**カンバンボード**による直感的な進捗管理と**売上レポート**による経営分析を実現します。

<div align="center">

![Kanban Board](docs/screenshots/kanban.png)

*カンバンボード形式の案件管理画面*

</div>

---

## Features | 機能

<table>
<tr>
<td width="50%">

### 🏠 物件管理
- 物件情報のCRUD操作
- 複数画像のアップロード
- おすすめポイントの設定
- ステータス管理（空室/予約中/入居中）

</td>
<td width="50%">

### 👥 顧客管理
- 顧客情報・希望条件の管理
- 条件に合う物件の自動マッチング
- 連絡先・年収などの詳細情報

</td>
</tr>
<tr>
<td width="50%">

### 📋 案件管理（カンバンボード）
- 8段階のステータス管理
- ドラッグ&ドロップ風の直感操作
- 内見予約・成約のスタンプ表示
- 案件ごとのメモ機能

</td>
<td width="50%">

### 📊 売上レポート
- 月間成約数のグラフ表示
- 営業担当別の実績分析
- 物件稼働率の可視化

</td>
</tr>
<tr>
<td width="50%">

### 🔐 認証・権限管理
- JWT認証（Access + Refresh Token）
- ロールベースアクセス制御
- 管理者/営業の権限分離

</td>
<td width="50%">

### 🎨 和モダンUI
- 温かみのあるストーングレー基調
- スタンプ風バッジデザイン
- レスポンシブ対応

</td>
</tr>
</table>

---

## Tech Stack | 技術スタック

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS |
| **State Management** | TanStack Query, Zustand |
| **Backend** | Node.js, Express, TypeScript |
| **Database** | PostgreSQL (prod) / SQLite (dev) |
| **ORM** | Prisma |
| **Authentication** | JWT (Access + Refresh Token) |
| **Validation** | Zod |

---

## Development Process | 開発プロセス

<div align="center">

### 🤖 AI-Powered Development

</div>

本プロジェクトは、**AIエージェント（Claude Code）を開発パートナーとして活用**し、設計から実装までを迅速かつ高品質に実現しました。

- **要件定義・設計**: 自然言語での対話を通じて、システム設計とデータベース設計を策定
- **フルスタック実装**: フロントエンドからバックエンド、認証機能まで一貫して実装
- **コードレビュー**: ベストプラクティスに基づいたコード品質の確保
- **ドキュメント作成**: README、API仕様書の自動生成

> AIとの協業により、従来数週間かかる開発を大幅に短縮し、高い生産性と品質を両立しました。

---

## Getting Started | セットアップ

### Prerequisites | 前提条件

- Node.js 18+

### Installation | インストール

```bash
# Clone the repository
git clone https://github.com/morimori963/real-estate-system.git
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

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3000 |

### Test Users | テストユーザー

| Role | Email | Password |
|------|-------|----------|
| 管理者 | admin@example.com | password123 |
| 営業 | sales1@example.com | password123 |
| 営業 | sales2@example.com | password123 |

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
│       │   └── middleware/ # Auth & Error Handling
│       ├── prisma/         # Database Schema & Seed
│       └── package.json
│
├── docs/screenshots/       # Screenshots for README
└── README.md
```

---

## API Endpoints | API仕様

<details>
<summary>クリックで展開</summary>

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | ログイン |
| POST | `/api/auth/refresh` | トークン更新 |
| POST | `/api/auth/logout` | ログアウト |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/properties` | 物件一覧 |
| GET | `/api/properties/:id` | 物件詳細 |
| POST | `/api/properties` | 物件作成 |
| PATCH | `/api/properties/:id` | 物件更新 |
| DELETE | `/api/properties/:id` | 物件削除 |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | 顧客一覧 |
| GET | `/api/customers/:id` | 顧客詳細 |
| POST | `/api/customers` | 顧客作成 |
| PATCH | `/api/customers/:id` | 顧客更新 |
| DELETE | `/api/customers/:id` | 顧客削除 |
| GET | `/api/customers/:id/matches` | マッチング物件 |

### Deals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/deals` | 案件一覧 |
| GET | `/api/deals/:id` | 案件詳細 |
| POST | `/api/deals` | 案件作成 |
| PATCH | `/api/deals/:id` | 案件更新 |
| DELETE | `/api/deals/:id` | 案件削除 |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/monthly` | 月間レポート |
| GET | `/api/reports/sales-performance` | 営業実績 |
| GET | `/api/reports/property-occupancy` | 物件稼働率 |

</details>

---

## License | ライセンス

MIT License

---

<div align="center">

**Built with 💻 and 🤖**

*Human-AI Collaboration Project*

</div>
