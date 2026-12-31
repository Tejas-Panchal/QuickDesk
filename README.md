# QuickDesk — MERN Help Desk Application

QuickDesk is a full-stack help desk ticketing application built with the MERN stack (MongoDB, Express.js, React, Node.js) matching the Odoo x CGC Mohali Hackathon **QuickDesk** specification.

## Features

- **JWT Authentication**: Registration and login with bcrypt-hashed passwords, normalized emails, and protected routes.
- **Role-Based Access Control (RBAC)**:
  - **End User**: Create tickets with priority & attachments, search/filter/sort their own tickets, upvote/downvote, share ticket links, and reply on their own tickets.
  - **Support Agent**: Multiple ticket queues (`All Tickets`, `My Tickets`, `Unassigned`, `Created by Me`), assign/reassign/unassign tickets, update status & priority, reply, vote, share, and create tickets like end users.
  - **Admin**: All agent permissions plus user role management and ticket category management.
- **Search, Filtering, Sorting & Pagination**: Server-side filtering by keyword, status, priority, category, and queue (`scope`), plus sorting by `Newest`, `Recently Modified`, `Most Replied`, and `Most Voted` (via MongoDB aggregation).
- **Upvotes & Downvotes**: Toggleable upvote/downvote support on tickets (`POST /api/tickets/:id/vote`) with net vote score displayed on cards and detail views.
- **In-App Notifications**: Stored in MongoDB with unread badge count in the header and a dedicated `/notifications` page (triggered on ticket creation, assignment, status changes, and new replies).
- **Profile & Settings**: Dedicated `/profile` page displaying account details, role permissions, and notification status.
- **Analytics Dashboard**: MongoDB aggregation pipeline (`$facet` + `$group`) powering total, open, in progress, resolved, closed, and unassigned ticket counts.
- **Database Indexing & Security**: Compound Mongoose indexes for fast queries, regex escaping, `ObjectId`/enum validation, 5 MB image-only Multer uploads with temp-file cleanup, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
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
| `GET` | `/api/tickets` | Auth | List tickets (`?scope=&sort=&search=&status=&priority=&category=&page=&limit=`) |
| `POST` | `/api/tickets` | Auth | Create a new ticket |
| `GET` | `/api/tickets/:id` | Auth | Get single ticket with populated comments |
| `PUT` | `/api/tickets/:id` | Auth | Comment (owner/staff), update status/priority/assignee (Agent/Admin) |
| `POST` | `/api/tickets/:id/vote` | Auth | Toggle upvote/downvote (`{ value: "up" \| "down" }`) |
| `GET` | `/api/notifications` | Auth | List user notifications & unread count |
| `PUT` | `/api/notifications/read-all` | Auth | Mark all notifications as read |
| `PUT` | `/api/notifications/:id/read` | Auth | Mark a single notification as read |
| `POST` | `/api/upload` | Auth | Upload JPG/PNG attachment (max 5 MB) to Cloudinary |
