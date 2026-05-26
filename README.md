# CoreControl – Business Process Automation Platform

A full-stack business automation platform with JWT auth, task management, resource allocation, team management, workflows, webhooks, and analytics dashboards.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (access + refresh tokens) |
| Email | NodeMailer |
| Scheduling | node-cron |
| Frontend | React 18, React Router v6 |
| Charts | Recharts |
| Notifications | react-hot-toast |

---

## Project Structure

```
corecontrol/
├── backend/
│   ├── controllers/
│   │   ├── authController.js       # Register, login, verify, refresh, reset
│   │   ├── taskController.js       # Full task CRUD + assign + comments
│   │   └── mainController.js       # Resources, teams, users, dashboard, reports, workflows, webhooks
│   ├── middleware/
│   │   └── auth.js                 # protect, restrictTo, requirePermission
│   ├── models/
│   │   ├── User.js                 # User with roles, permissions, performance
│   │   ├── Task.js                 # Tasks with triggers, subtasks, recurring
│   │   └── index.js                # Team, Resource, Workflow, Webhook, Report models
│   ├── routes/                     # Route files for each module
│   ├── services/
│   │   ├── emailService.js         # NodeMailer email templates
│   │   ├── webhookService.js       # Webhook dispatch (Slack, Trello, custom)
│   │   └── schedulerService.js     # Cron: overdue detection, reminders, recurring tasks
│   ├── utils/
│   │   ├── logger.js               # Winston logger
│   │   └── seed.js                 # Database seed script
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/AuthContext.js  # Auth state + token refresh
        ├── services/api.js         # Axios + all API calls
        ├── components/layout/      # Sidebar, Topbar, AppLayout
        ├── pages/
        │   ├── LoginPage.js        # Login, Register, ForgotPassword, Reset, Verify
        │   ├── DashboardPage.js    # Stats + charts
        │   ├── TasksPage.js        # Task list + CRUD modal
        │   ├── TaskDetailPage.js   # Full task view + comments + progress
        │   ├── ResourcesPage.js    # Resource cards + utilization
        │   ├── TeamsPage.js        # Team management
        │   ├── UsersPage.js        # User list + role management
        │   ├── ReportsPage.js      # Generate + view reports
        │   ├── WorkflowsPage.js    # Workflow builder with steps
        │   ├── WebhooksPage.js     # Webhook management
        │   └── ProfilePage.js      # User profile + permissions
        ├── App.js
        └── index.css               # Design system + global styles
```

---

## Setup & Running

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd corecontrol

# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and SMTP config

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. Configure environment

**backend/.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/corecontrol
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=30d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
EMAIL_FROM=CoreControl <noreply@corecontrol.com>
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Seed the database (optional)

```bash
cd backend
npm run seed
```

This creates demo accounts:
| Email | Password | Role |
|-------|----------|------|
| admin@corecontrol.com | Admin@1234 | Super Admin |
| manager@corecontrol.com | Manager@1234 | Manager |
| alice@corecontrol.com | Alice@1234 | Employee |

### 4. Run the app

```bash
# Terminal 1 – Backend
cd backend
npm run dev   # uses nodemon

# Terminal 2 – Frontend
cd frontend
npm start
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET | /api/auth/verify/:token | Verify email |
| POST | /api/auth/refresh | Refresh tokens |
| POST | /api/auth/forgot-password | Request reset link |
| POST | /api/auth/reset-password/:token | Reset password |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |

### Tasks
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/tasks | List tasks (with filters) |
| POST | /api/tasks | Create task |
| GET | /api/tasks/:id | Get task detail |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| POST | /api/tasks/:id/assign | Assign users |
| POST | /api/tasks/:id/comment | Add comment |
| GET | /api/tasks?isTemplate=true | Get templates |
| POST | /api/tasks/:id/from-template | Create from template |

### Resources, Teams, Users, Reports, Workflows, Webhooks
All follow standard REST patterns — see routes/ directory.

---

## Features

- ✅ **JWT Auth** – Access + refresh token rotation, email verification, password reset
- ✅ **Role-Based Access** – superadmin, admin, manager, employee with granular permissions
- ✅ **Task Management** – Create, assign, track, comment, recurring tasks, templates
- ✅ **Workflow Builder** – Multi-step workflows with role assignments
- ✅ **Resource Allocation** – Dynamic scheduling with utilization tracking
- ✅ **Team Hierarchies** – Nested teams with manager relationships
- ✅ **Reports** – Resource utilization, workflow efficiency, team performance
- ✅ **Webhooks** – Slack, Trello, Google Calendar, and custom HTTP integrations
- ✅ **Cron Jobs** – Overdue detection, deadline reminders, recurring task generation
- ✅ **Dashboard** – Real-time stats, charts, recent activity
- ✅ **Dark UI** – Professional dark-themed frontend with recharts
