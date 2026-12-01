import { PrismaClient, Priority, TaskStatus } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const day = (n: number) => new Date(Date.now() + n * 86400000)

async function main() {
  const hash = (p: string) => bcrypt.hash(p, 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@example.com', passwordHash: await hash('Admin123!'), role: 'ADMIN' },
  })
  const user1 = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: { name: 'User 1', email: 'user@example.com', passwordHash: await hash('UserPass123!'), role: 'USER' },
  })
  const user2 = await prisma.user.upsert({
    where: { email: 'user2@example.com' },
    update: {},
    create: { name: 'User 2', email: 'user2@example.com', passwordHash: await hash('UserPass123!'), role: 'USER' },
  })

  if ((await prisma.task.count()) === 0) {
    const t = (
      title: string, status: TaskStatus, priority: Priority, due: number | null,
      assignedTo: number | null, createdBy: number, description?: string,
    ) => ({ title, status, priority, dueDate: due === null ? null : day(due), assignedTo, createdBy, description })

    await prisma.task.createMany({
      data: [
        t('Login page хөгжүүлэх', 'TODO', 'HIGH', 5, user1.id, admin.id, 'Нэвтрэх хуудасны UI болон validation'),
        t('REST API холбох', 'IN_PROGRESS', 'MEDIUM', 3, user2.id, admin.id),
        t('Database schema', 'DONE', 'LOW', -2, user1.id, admin.id),
        t('Dashboard статистик', 'TODO', 'MEDIUM', -1, user2.id, user1.id),
        t('Swagger баримтжуулалт', 'IN_PROGRESS', 'LOW', 7, user1.id, admin.id),
        t('Seed script бичих', 'DONE', 'MEDIUM', -5, user2.id, admin.id),
        t('README бичих', 'TODO', 'LOW', 10, null, user1.id),
        t('Эрхийн шалгалт тест', 'IN_PROGRESS', 'HIGH', 2, user1.id, user2.id),
        t('Demo бэлтгэх', 'TODO', 'HIGH', 14, user2.id, admin.id),
      ],
    })
  }

  console.log('Seed дууслаа: 1 ADMIN, 2 USER, даалгаврууд')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
