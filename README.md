# Task Management System — Backend

NestJS + TypeScript + MySQL 8 + Prisma + JWT. Word-ийн (Task_Management_System.docx) 2–6, 8-р хэсгийн дагуу.

## 1. MySQL бэлтгэх

Хоёр аргын аль нэгийг сонго:

- **Docker:** `docker compose up -d` (MySQL 8, `taskdb` өгөгдлийн сантай, root нууц үг `password`)
- **Өөрийн MySQL** (MySQL Installer, XAMPP, Workbench...): ажиллаж байгаа эсэхийг шалгаад `.env`-ийн `DATABASE_URL`-д өөрийн user/нууц үгийг бичнэ. Өгөгдлийн санг Prisma өөрөө үүсгэнэ.

## 2. Суулгах, ажиллуулах

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env  → дараа нь .env-ийг засна
npx prisma migrate dev --name init   # хүснэгтүүд (users, tasks) + migration файл үүсгэнэ
npm run seed                          # 1 ADMIN, 2 USER, 9 даалгавар
npm run start:dev
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/docs  (Authorize товчоор `accessToken` оруулна)

Seed хэрэглэгчид:

| Email | Нууц үг | Эрх |
|-------|---------|-----|
| admin@example.com | Admin123! | ADMIN |
| user@example.com | UserPass123! | USER |
| user2@example.com | UserPass123! | USER |

Production: `npm run build`, `npx prisma migrate deploy`, `npm run start:prod`.

## 3. Frontend холбох

Frontend хавтас дотор `.env` файл үүсгэнэ (frontend-ийн `npm run dev`-ийг дахин асаана):

```
VITE_API_URL=http://localhost:3000
```

`.env` байхгүй бол frontend DEMO горимд (backend-гүй) ажиллана.

## API (Word, 6-р хэсэг)

| Method | Endpoint | Эрх |
|--------|----------|-----|
| POST | /auth/register | Public |
| POST | /auth/login | Public (минутад 5 оролдлого) |
| GET | /auth/me | Нэвтэрсэн |
| GET | /users | ADMIN |
| GET | /users/assignees | Нэвтэрсэн (нэр, ID) |
| GET | /users/:id | ADMIN / өөрөө |
| PATCH | /users/:id/role | ADMIN |
| GET | /tasks | Жагсаалт: `search, status, priority, assignedTo, sortBy, order, page, limit` |
| GET | /tasks/stats | USER өөрийнх, ADMIN нийт |
| GET | /tasks/:id | Үүсгэгч / хариуцагч / ADMIN |
| POST | /tasks | Нэвтэрсэн (createdBy = JWT) |
| PATCH | /tasks/:id | Үүсгэгч / ADMIN |
| PATCH | /tasks/:id/status | Үүсгэгч / хариуцагч / ADMIN |
| DELETE | /tasks/:id | Үүсгэгч / ADMIN |

## Аюулгүй байдал (NFR)

- JWT signature + expiration шалгана, хугацаа `JWT_EXPIRES_IN`-ээр тохируулагдана (NFR-01)
- Нууц үг bcrypt-ээр hash, `password_hash` response-д гарахгүй (NFR-02)
- JWT secret, DB credential `.env`-д; `.env` нь `.gitignore`-д орсон (NFR-03)
- DTO validation, `@Roles` guard, resource-level шалгалт (NFR-04)
- Prisma (parameterized query), CORS, login rate limit (NFR-05)
- HTTP төлөв: 400, 401, 403, 404, 409, 429 (NFR-06)
- Production-д HTTPS (reverse proxy) ашиглана (NFR-07)

## Бүтэц

```
prisma/schema.prisma   users, tasks хүснэгт, enum, FK
prisma/seed.ts         seed script
src/auth               register, login, me, JWT strategy, guard-ууд
src/users              хэрэглэгч, эрх
src/tasks              CRUD, filter, pagination, stats
```
egeg