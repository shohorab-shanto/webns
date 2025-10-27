# WebNS Support Portal

A full-stack support portal built with Laravel (backend) and React (frontend) featuring authentication with roles, ticket management, comments, and chat.

## Features
- Token-based authentication (Sanctum): Register, Login, Logout
- Roles: Admin and Customer
- Tickets: CRUD with Subject, Description, Category, Priority, Attachment, Status
- Comments: Threaded under tickets, Admin/Customer access
- Chat: Two-way customer ↔ admin chat linked to tickets (polling; ready for WebSockets)
- REST API secured with role-based access, MySQL integration
- Clean React UI with basic validation

## Prerequisites
- PHP 8.2+, Composer
- MySQL
- Node.js 18+
- Valet for local domain (optional)

## Setup

### Backend (Laravel)
1. Copy env: `cp backend/.env.example backend/.env` and adjust values:
   - `APP_URL=http://webns.test`
   - `DB_CONNECTION=mysql`
   - `DB_DATABASE=webns`
   - `DB_USERNAME=root` (or your user)
   - `DB_PASSWORD=` (if any)
2. Install deps: `cd backend && composer install`
3. Generate key: `php artisan key:generate`
4. Create DB if missing: `mysql -u root -e "CREATE DATABASE IF NOT EXISTS webns;"`
5. Migrate: `php artisan migrate`
6. Install Sanctum: already installed and migrated
7. Storage link: `php artisan storage:link`
8. Serve via Valet: `valet link webns` -> open `http://webns.test`

### Backend (Laravel) — Run with Docker (MySQL)
- From `backend/`:
  - Start: `docker compose up -d --build`
  - Logs: `docker compose logs -f`
  - Shell: `docker compose exec app bash`
  - Rerun migrations: `docker compose exec app php artisan migrate --force`

### Frontend (React)
1. Set API base: create `frontend/.env`
   - `VITE_API_BASE=http://webns.test/api`
   - `VITE_API_BASE=http://localhost:8000/api` (for local Docker)
2. Install deps: `cd frontend && npm install`
3. Run dev server: `npm run dev` -> open `http://localhost:5173`

## API Overview
Base URL: `http://webns.test/api`

### Auth
- `POST /register` { name, email, password, role? } -> { user, token }
- `POST /login` { email, password } -> { user, token }
- `POST /logout` (Bearer token)

### Tickets
- `GET /tickets` -> Paginated list (admin: all, customer: own)
- `POST /tickets` (multipart) { subject, description, category?, priority?, attachment? } -> Ticket
- `GET /tickets/{id}` -> Ticket
- `PUT /tickets/{id}` { subject?, description?, category?, priority?, status?, attachment? }
- `DELETE /tickets/{id}`

Priority: `low|medium|high|urgent`, Status: `open|in_progress|resolved|closed`

### Comments
- `GET /tickets/{id}/comments` -> Paginated list
- `POST /tickets/{id}/comments` { body } -> Comment

### Messages (Chat)
- `GET /tickets/{id}/messages` -> Paginated list
- `POST /tickets/{id}/messages` { body } -> Message

### Auth Notes
- Use `Authorization: Bearer <token>` for protected endpoints.
- Sanctum configured for bearer token usage.

## Chat (Real-Time)
Current implementation uses 3s polling on the ticket detail page.

To enable WebSockets/Pusher later:
1. Backend:
   - Configure `BROADCAST_DRIVER=pusher` in `.env`
   - Install broadcasting deps: `composer require pusher/pusher-php-server`
   - Create `MessageCreated` event and broadcast on `messages.store`
2. Frontend:
   - Install Echo: `npm i laravel-echo pusher-js`
   - Subscribe to `Ticket.{id}` channel; append messages in real-time.

## Security
- Input validation on all controllers
- Role-based access checks (admin vs customer) on tickets/comments/messages
- CORS enabled for `http://localhost:5173` and Valet domain

## Version Control
- Initialize Git and make meaningful commits, e.g.:
  - `feat(auth): add sanctum auth and role field`
  - `feat(tickets): implement CRUD with attachment upload`
  - `feat(comments): add ticket comments endpoints`
  - `feat(chat): messages endpoints and frontend polling`
  - `feat(frontend): react pages and API client`
  - `docs: add README and API overview`

## Notes
- Attachment links are served via `storage:link` under `/storage/attachments/...` and resolved in the frontend.
- Adjust `config/cors.php` origins if your domains differ.

