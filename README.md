# TI-1C Class Portal

**Teknologi Rekayasa Komputer 26** — Class management portal with 9-tier organizational structure, activity documentation, task tracking, course materials, and class treasury.

## Overview

A full-stack web application for managing TI-1C (Teknologi Rekayasa Komputer 26) class activities built with:

- **Frontend**: Next.js 16.5.0 App Router + React 19 + TypeScript + Tailwind CSS v4
- **Backend**: SQLite + Drizzle ORM + Next.js Server Actions
- **Auth**: JWT-based session management with bcrypt
- **Deployment**: Docker Compose + Cloudflare Tunnel

## Features

### Public Features
- Landing page with hero, overview, 9-tier structure grid
- Activity highlight carousel with automatic rotation
- Student roster directory with search and filtering
- Neobrutalist design system (ink, coral-punch, acid-lime, cyber-cyan, electric-yellow)

### Authentication
- Login with nickname + password (default: `NICKNAME + last 2 digits of NIM`)
- Forced password change on first login
- 7-day session expiration
- One-click demo login for all roles (ketua, wakil, sekretaris, bendahara, pj, user)

### Role-Based Access Control
| Role | Access Level |
|------|--------------|
| **Ketua** | Full access (admin + all management) |
| **Wakil** | Full access (admin + all management) |
| **Sekretaris** | Manage announcements, activity logs, academic |
| **Bendahara** | Manage treasury (payments/expenses), announcements |
| **PJ Matkul** | Manage materials for assigned courses, announcements |
| **Anggota** | View-only access to all content |

### Dashboard Pages
1. **Overview**: Stats, pinned announcements, deadline radar, today's schedule
2. **Pengumuman**: Public announcements with comments, emoji picker, pin/unpin
3. **Tugas**: Task tracker with status (belum/on-progres/sudah), deadline alerts
4. **Mata Kuliah**: Course list, materials (file or external link), PJ assignments
5. **Kas Kelas**: Weekly payment matrix (cash/cashless/unpaid), expense tracking
6. **Jadwal**: Weekly schedule by day with course info
7. **Admin**: Student role/tier management, password reset, seed reset

## Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Deployment Steps

1. **Clone and configure**:
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Generate secure JWT secret
   openssl rand -base64 48 >> .env
   ```

2. **Start services**:
   ```bash
   docker compose up -d --build
   ```

3. **Configure Cloudflare Tunnel** (optional):
   - The app runs on `localhost:3000`
   - In your existing Cloudflare Tunnel, add a route pointing to `http://localhost:3000`
   - No Docker changes needed – your existing tunnel setup works as-is

4. **Access the portal**:
   - Public URL: `http://localhost:3000` (or tunnel domain)
   - Login demo: Use "Quick Login Demo" buttons on `/login`

### Initial Login Credentials

The portal seeds with 25 students. Default passwords follow the pattern:
```
password = NICKNAME + last 2 digits of NIM
```

Example: Student "FAUZAN" with NIM "4.33.26.2.014" → password = `FAUZAN14`

#### Quick Demo Login
Click the one-click demo buttons on the login page to test each role instantly.

## Technical Specifications

### Database Schema

**Tables**:
- `students`: Student profiles with role, tier, PJ assignments
- `courses`: Course metadata (code, name, lecturer, aliases)
- `course_sessions`: Weekly schedule (day, time, room, kind)
- `announcements`: Public posts with category, pin status
- `announcement_comments`: Nested comments on announcements
- `tasks`: Course assignments with deadline, submission method
- `user_task_progress`: Individual task status tracking
- `materials`: Course materials (file upload or external link)
- `kas_dates`: Weekly payment dates (Mondays)
- `kas_payments`: Student payment status (5000 IDR/week)
- `kas_expenses`: Class spending records
- `activity_logs`: Activity documentation (images)

**Design Decisions**:
- UUID text for dynamic entities (students, announcements, tasks, materials, activity logs)
- Integer autoincrement for related tables (kas_dates, kas_payments, kas_expenses, user_task_progress, announcement_comments)
- SQLite for simplicity and Docker-friendly deployment
- Drizzle ORM for type-safe queries

### File Upload

- **Location**: `data/uploads/` (Docker volume `/data/uploads`)
- **Types**: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, TXT, ZIP, PNG, JPG, JPEG, WEBP
- **Max size**: 15 MB
- **Serving**: `GET /api/files/[filename]` (public access)
- **Note**: Activity log images are public; course materials are publicly accessible

### Authentication Flow

1. User submits nickname + password
2. System looks up student by uppercase nickname
3. Validates password against bcrypt hash
4. Creates JWT session (7-day expiry)
5. Redirects to:
   - `/dashboard` if password already changed
   - `/ganti-password` if `mustChangePassword = true`

### Deployment Architecture

```
Internet
   ↓
Cloudflare Tunnel (your existing setup)
   ↓
localhost:3000
   ↓
Docker Container (Next.js App)
   ↓
SQLite DB (/data/portal.db)
   ↓
Uploads (/data/uploads)
```

## Development

### Local Development

1. **Install dependencies**:
   ```bash
   bun install
   ```

2. **Start development server**:
   ```bash
   bun run dev
   ```

3. **Access**:
   - App: `http://localhost:3000`
   - Health: `http://localhost:3000/api/health`

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | Yes | 48+ character random string for JWT signing |
| `DATABASE_PATH` | No | SQLite DB path (default: `cwd/data/portal.db`) |
| `UPLOAD_DIR` | No | File upload directory (default: `cwd/data/uploads`) |
| `NODE_ENV` | No | `development` or `production` |
| `DEMO_LOGIN` | No | Enable demo login buttons (default: `true`) |

### Database Management

**Reset seed data**:
- Admin page has "Reset Seed" button
- Deletes all dynamic data (announcements, tasks, materials,kas, activity logs)
- Restores 25 students + 9 courses + sessions

**Backup**:
- SQLite database: `data/portal.db`
- Uploads: `data/uploads/`
- Use Docker volumes: `sqlite_data`, `uploads`

## Configuration Files

| File | Purpose |
|------|---------|
| `next.config.ts` | Next.js config (standalone output, Turbopack) |
| `docker-compose.yml` | App service definition |
| `Dockerfile` | Multi-stage build (deps → builder → runner) |
| `.env.example` | Environment variable template |
| `references/PRD.txt` | Product requirements document |

## Troubleshooting

### Docker Build Fails
- Ensure Docker has sufficient disk space
- Check network access to npm registry
- Verify `bun.lockb` is present

### Login Issues
- Verify `JWT_SECRET` is set (minimum 48 chars)
- Check database at `data/portal.db` exists
- Reset seed if database corrupted: Docker admin page or re-run seed

### Port Already in Use
- Change port mapping in `docker-compose.yml`:
  ```yaml
  ports:
    - "127.0.0.1:3001:3000"  # Host:container
  ```

## Future Enhancements

- Global search across announcements, tasks, materials
- Edit existing materials
- PDF export of schedules and rosters
- Email notifications for deadlines
- Mobile responsive enhancements
- Offline capability (PWA)

## License

This is a class project for **Teknologi Rekayasa Komputer 26** (TI-1C).
