# QuickDesk — MERN Help Desk Application

QuickDesk is a full-stack help desk ticketing application built with the MERN stack (MongoDB, Express.js, React, Node.js). It lets end users raise and track support tickets while support agents and admins manage assignments, priorities, statuses, categories, and user roles.

## Features

- **JWT Authentication**: Registration and login with bcrypt-hashed passwords, normalized emails, and protected routes.
- **Role-Based Access Control (RBAC)**:
  - **End User**: Create tickets with priority & attachments, search/filter their own tickets, and post comments.
  - **Support Agent**: View/search/filter all tickets, assign/reassign/unassign tickets, update status & priority, and reply to users.
  - **Admin**: All agent permissions plus user role management and ticket category management.
- **Search, Filter & Pagination**: Filter tickets by keyword, status, priority, category, and assignee with server-side pagination.
- **Analytics Dashboard**: Real-time MongoDB aggregation (`$facet` + `$group`) powering total, open, in progress, resolved, closed, and unassigned ticket counts.
- **Ticket Priority**: Support for `Low`, `Medium`, `High`, and `Urgent` priorities across creation, filtering, listing, and detail views.
- **File Attachments**: Authenticated JPG/PNG uploads (max 5 MB) stored in Cloudinary with automatic temp-file cleanup.
- **Demo Seed Script**: Idempotent `backend/seed.js` script that populates demo accounts, categories, and realistic tickets.

## Getting Started

### 1. Backend Setup

```bash
git clone https://github.com/Tejas-Panchal/QuickDesk.git
cd QuickDesk/backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, and Cloudinary credentials in .env
npm run seed     # optional: populate demo users, categories, and tickets
npm run server   # development (nodemon)
# or: npm start  # production
```

### 2. Frontend Setup

```bash
cd ../frontend
npm install
npm start
```

The frontend runs on `http://localhost:3000` (proxying `/api` to `http://localhost:5000`).

### Demo Accounts (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@quickdesk.local` | `Admin@123` |
| Support Agent | `agent@quickdesk.local` | `Agent@123` |
| End User | `user@quickdesk.local` | `User@123` |

## API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Public | Register a new `End User` |
| `POST` | `/api/users/login` | Public | Authenticate and receive JWT |
| `GET` | `/api/users/me` | Auth | Get current user profile |
| `GET` | `/api/users/agents` | Agent/Admin | List assignable support staff |
| `GET` | `/api/users` | Admin | List all users |
| `PUT` | `/api/users/:id/role` | Admin | Update a user's role |
| `GET` | `/api/categories` | Public | List ticket categories |
| `POST` | `/api/categories` | Admin | Create a category |
| `PUT` | `/api/categories/:id` | Admin | Rename a category |
| `DELETE` | `/api/categories/:id` | Admin | Delete an unused category |
| `GET` | `/api/tickets/stats` | Auth | Aggregated ticket counts by status & priority |
| `GET` | `/api/tickets` | Auth | List tickets (`?search=&status=&priority=&category=&page=&limit=`) |
| `POST` | `/api/tickets` | Auth | Create a new ticket |
| `GET` | `/api/tickets/:id` | Auth | Get single ticket with populated comments |
| `PUT` | `/api/tickets/:id` | Auth | Comment (owner/staff), update status/priority/assignee (Agent/Admin) |
| `POST` | `/api/upload` | Auth | Upload JPG/PNG attachment (max 5 MB) to Cloudinary |
