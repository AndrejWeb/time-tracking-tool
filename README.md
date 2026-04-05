# ⏱️ Time Tracking & Reporting Tool

A full-stack time tracking application for freelancers and small teams. Track time on projects, manage clients, generate reports, and export data - all with a modern, responsive interface.

![Node.js](https://img.shields.io/badge/Node.js-20-green)
![Vue.js](https://img.shields.io/badge/Vue.js-3-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED)

---
![](screenshots/01.png)
![](screenshots/02.png)
![](screenshots/03.png)
![](screenshots/04.png)
---

## 📋 Features

### Time Tracking
- **Live Timer** - Start/stop timer with one click, visible in the top bar across all pages
- **Manual Entry** - Add time entries manually with date, duration, and description
- **Running Timer Widget** - Always-visible timer in the navigation bar
- **Billable/Non-billable** - Mark entries as billable or non-billable

### Project & Client Management
- **Projects** - Create projects with hourly rates, budgets, and status tracking
- **Clients** - Manage client information linked to projects
- **Tags** - Organize time entries with color-coded tags
- **Team Members** - Assign team members to projects

### Reports & Analytics
- **Dashboard** - At-a-glance view of today/week/month hours, project breakdown, and weekly trends
- **Summary Reports** - Total hours, billable amounts, and revenue for any date range
- **By Project** - Time breakdown per project with budget utilization
- **By Client** - Time and revenue grouped by client
- **By Team Member** - Individual productivity reports
- **Daily Breakdown** - Day-by-day time distribution
- **Timesheet View** - Weekly grid view of hours per project
- **CSV Export** - Export any report to CSV for external use

### Authentication & Security
- **JWT Authentication** - Secure login with JSON Web Tokens
- **Role-based Access** - Admin and Member roles
- **Protected Routes** - Frontend route guards + API middleware

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js 20, Express.js, TypeScript |
| **ORM** | Prisma 5 |
| **Database** | PostgreSQL 16 |
| **Validation** | Zod |
| **Auth** | JWT (jsonwebtoken + bcryptjs) |
| **Frontend** | Vue 3 (Composition API + `<script setup>`) |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS v4 |
| **State** | Pinia |
| **Charts** | Chart.js + vue-chartjs |
| **HTTP Client** | Axios |
| **Icons** | Heroicons |
| **Containerization** | Docker + Docker Compose |

---

## 📦 Prerequisites

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- That's it! Everything else runs inside containers.

> If you want to develop locally without Docker, you'll also need:
> - Node.js 20+
> - PostgreSQL 16
> - npm 9+

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd time-tracking-tool
```

### 2. Start with Docker Compose

```bash
docker compose up -d --build
```

This will:
- Start a **PostgreSQL 16** database
- Build and start the **Express.js API** (with automatic migration and seeding)
- Build and start the **Vue.js frontend** (served via Nginx)

### 3. Access the Application

| Service | URL |
|---------|-----|
| **Frontend** | [http://localhost:3003](http://localhost:3003) |
| **API** | [http://localhost:8003/api](http://localhost:8003/api) |
| **Health Check** | [http://localhost:8003/health](http://localhost:8003/health) |

### 4. Log In

Use one of the seeded demo accounts:

| Email | Password | Role |
|-------|----------|------|
| `admin@timetrack.local` | `password` | Admin |
| `alice@timetrack.local` | `password` | Member |
| `bob@timetrack.local` | `password` | Member |

---

## 🏗️ Architecture

```
time-tracking-tool/
├── api/                          # Express.js + TypeScript backend
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (5 models)
│   │   ├── migrations/           # Database migrations
│   │   └── seed.ts               # Seed data
│   └── src/
│       ├── app.ts                # Express app setup
│       ├── config/               # Environment configuration
│       ├── middleware/            # Auth, validation, error handling
│       ├── modules/              # Feature modules
│       │   ├── auth/             # Login, register, me
│       │   ├── users/            # User management
│       │   ├── clients/          # Client CRUD
│       │   ├── projects/         # Project CRUD
│       │   ├── time-entries/     # Time entry CRUD + timer
│       │   ├── tags/             # Tag CRUD
│       │   ├── reports/          # Reports & CSV export
│       │   └── dashboard/        # Dashboard aggregations
│       ├── routes.ts             # Route aggregator
│       └── utils/                # Prisma client, JWT, CSV helpers
├── frontend/                     # Vue 3 + Vite frontend
│   └── src/
│       ├── api/                  # Axios client with JWT interceptor
│       ├── components/           # Reusable components
│       │   ├── layout/           # AppLayout, Sidebar
│       │   ├── timer/            # TimerWidget
│       │   ├── charts/           # WeeklyChart, ProjectPieChart
│       │   └── ui/               # Modal, Pagination, Toast
│       ├── pages/                # Route pages
│       │   ├── Dashboard.vue
│       │   ├── Timer.vue
│       │   ├── time-entries/
│       │   ├── projects/
│       │   ├── clients/
│       │   ├── reports/
│       │   ├── settings/
│       │   └── auth/
│       ├── stores/               # Pinia stores (auth, timer)
│       ├── types/                # TypeScript interfaces
│       └── router/               # Vue Router with auth guards
├── docker/
│   ├── api/
│   │   ├── Dockerfile
│   │   └── entrypoint.sh        # Smart startup (migrate + conditional seed)
│   └── frontend/
│       ├── Dockerfile            # Multi-stage build
│       └── nginx/
│           └── default.conf      # SPA routing + API proxy
└── docker-compose.yml
```

### Design Patterns & Principles

- **Modular Architecture** - Each feature is a self-contained module (controller, service, routes, schema)
- **Repository Pattern** - Prisma client abstracted through service layers
- **Middleware Chain** - Authentication → Validation → Controller → Error Handler
- **Composition API** - Vue 3 `<script setup>` for clean, reusable component logic
- **Store Pattern** - Pinia stores for shared state (auth, timer)
- **Guard Pattern** - Route guards for authentication and authorization
- **DTO/Schema Validation** - Zod schemas validate all API inputs
- **Smart Entrypoint** - Docker entrypoint runs migrations and seeds only when needed

### Database Schema

```
┌──────────┐     ┌──────────┐     ┌───────────┐
│   User   │────<│  Project  │>────│   Client   │
│          │     │          │     │           │
│ id       │     │ id       │     │ id        │
│ email    │     │ name     │     │ name      │
│ name     │     │ hourlyRate│     │ email     │
│ role     │     │ budget   │     │ company   │
│ password │     │ status   │     │ phone     │
└──────────┘     └──────────┘     └───────────┘
                      │
                      │
                 ┌────┴─────┐     ┌──────────┐
                 │TimeEntry │>────│   Tag    │
                 │          │     │          │
                 │ id       │     │ id       │
                 │ description│    │ name     │
                 │ startTime │    │ color    │
                 │ endTime   │    └──────────┘
                 │ duration  │
                 │ billable  │
                 └──────────┘
```

---

## 📡 API Reference

All endpoints are prefixed with `/api`. Protected endpoints require `Authorization: Bearer <token>`.

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in (returns JWT token) |
| GET | `/api/auth/me` | Get current user profile |

### Clients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients |
| POST | `/api/clients` | Create a client |
| GET | `/api/clients/:id` | Get client details |
| PUT | `/api/clients/:id` | Update a client |
| DELETE | `/api/clients/:id` | Delete a client |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List all projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get project details |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |

### Time Entries
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/time-entries` | List entries (paginated, filterable) |
| POST | `/api/time-entries` | Create a manual entry |
| GET | `/api/time-entries/running` | Get running timer |
| POST | `/api/time-entries/start` | Start a timer |
| PUT | `/api/time-entries/:id/stop` | Stop a running timer |
| PUT | `/api/time-entries/:id` | Update an entry |
| DELETE | `/api/time-entries/:id` | Delete an entry |

### Tags
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tags` | List all tags |
| POST | `/api/tags` | Create a tag |
| PUT | `/api/tags/:id` | Update a tag |
| DELETE | `/api/tags/:id` | Delete a tag |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/summary` | Summary stats for date range |
| GET | `/api/reports/by-project` | Hours grouped by project |
| GET | `/api/reports/by-client` | Hours grouped by client |
| GET | `/api/reports/by-user` | Hours grouped by user |
| GET | `/api/reports/by-day` | Daily breakdown |
| GET | `/api/reports/timesheet` | Weekly timesheet grid |
| GET | `/api/reports/export/csv` | Export to CSV |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Aggregated dashboard data |

---

## 🔧 Local Development (Without Docker)

### Backend

```bash
cd api
cp .env.example .env    # Configure DATABASE_URL
npm install
npx prisma migrate dev  # Run migrations
npx prisma db seed      # Seed demo data
npm run dev              # Start dev server (port 3000)
```

### Frontend

```bash
cd frontend
npm install
npm run dev              # Start dev server (port 5173)
```

---

## 🐳 Docker Services

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| `postgres` | postgres:16-alpine | 5435:5432 | PostgreSQL database |
| `api` | Custom (Node 20 Alpine) | 8003:3000 | Express.js API |
| `frontend` | Custom (Nginx Alpine) | 3003:80 | Vue.js SPA |

### Useful Docker Commands

```bash
# Start all services
docker compose up -d --build

# View logs
docker compose logs -f api
docker compose logs -f frontend

# Restart a service
docker compose restart api

# Stop all services
docker compose down

# Stop and remove volumes (reset database)
docker compose down -v
```

---

## 📊 Screenshots

After logging in, you'll find:

1. **Dashboard** - Overview with today/week/month hours, weekly bar chart, and project doughnut chart
2. **Timer** - Large timer display with project/description selection
3. **Time Entries** - Paginated list with filters by project, date range, and billable status
4. **Projects** - Card grid showing all projects with status, budget, and team info
5. **Clients** - Table view of all clients with contact info
6. **Reports** - Multi-tab reports with interactive charts and CSV export
7. **Timesheet** - Weekly grid view for structured time review

---

## 📄 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

### Attribution Clause (Commercial Use)

If you use this software - in whole or in part - as the basis for a commercial
product or service, you are kindly requested to:

1. **Include a visible link** to [https://aaweb.tech](https://aaweb.tech) in
   your product's website, documentation, or "About" page with the text:
   *"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"*

2. **Mention this repository** in the README or credits of any public fork or
   derivative work.

This attribution is not a legal requirement of the MIT licence but **a sincere
request from the original author**. Respecting it is greatly appreciated and
helps support continued open-source development. 🙏

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
