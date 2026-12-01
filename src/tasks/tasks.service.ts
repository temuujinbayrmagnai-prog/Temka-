import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { AuthUser } from '../common/decorators'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTaskDto, ListTasksQuery, UpdateStatusDto, UpdateTaskDto } from './dto'

const include = {
  assignee: { select: { id: true, name: true } },
  creator: { select: { id: true, name: true } },
} satisfies Prisma.TaskInclude

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  // ADMIN: бүгд. USER: өөрийн үүсгэсэн эсвэл хуваарилагдсан.
  private scope(user: AuthUser): Prisma.TaskWhereInput {
    return user.role === 'ADMIN' ? {} : { OR: [{ createdBy: user.id }, { assignedTo: user.id }] }
  }

  private async load(id: number, user: AuthUser) {
    const task = await this.prisma.task.findUnique({ where: { id }, include })
    if (!task) throw new NotFoundException('Даалгавар олдсонгүй')
    const allowed = user.role === 'ADMIN' || task.createdBy === user.id || task.assignedTo === user.id
    if (!allowed) throw new ForbiddenException('Танд энэ даалгаварт хандах эрх байхгүй')
    return task
  }

  private assertOwnerOrAdmin(task: { createdBy: number }, user: AuthUser) {
    if (user.role !== 'ADMIN' && task.createdBy !== user.id) {
      throw new ForbiddenException('Зөвхөн үүсгэгч эсвэл ADMIN энэ үйлдлийг хийнэ')
    }
  }

  private async assertAssignee(id: number | null | undefined) {
    if (id === null || id === undefined) return
    const u = await this.prisma.user.findUnique({ where: { id } })
    if (!u) throw new BadRequestException('Хариуцагч бүртгэлгүй байна')
  }

  async list(q: ListTasksQuery, user: AuthUser) {
    const page = q.page ?? 1
    const limit = q.limit ?? 10
    const filters: Prisma.TaskWhereInput = {
      ...(q.search?.trim() ? { title: { contains: q.search.trim() } } : {}),
      ...(q.status ? { status: q.status } : {}),
      ...(q.priority ? { priority: q.priority } : {}),
      ...(q.assignedTo ? { assignedTo: q.assignedTo } : {}),
    }
    const where: Prisma.TaskWhereInput = { AND: [this.scope(user), filters] }
    const sortBy = q.sortBy ?? 'createdAt'
    const order = q.order ?? 'desc'

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include,
        orderBy: [{ [sortBy]: order } as Prisma.TaskOrderByWithRelationInput, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ])
    return { items, total, page, limit }
  }

  // Dashboard: DB-ээс бодно. USER өөрт хамаарахыг, ADMIN нийтийг харна.
  async stats(user: AuthUser) {
    const scope = this.scope(user)
    const count = (extra: Prisma.TaskWhereInput = {}) => this.prisma.task.count({ where: { AND: [scope, extra] } })
    const [total, todo, inProgress, done, overdue] = await Promise.all([
      count(),
      count({ status: 'TODO' }),
      count({ status: 'IN_PROGRESS' }),
      count({ status: 'DONE' }),
      count({ status: { not: 'DONE' }, dueDate: { lt: new Date() } }),
    ])
    return { total, todo, inProgress, done, overdue }
  }

  get(id: number, user: AuthUser) {
    return this.load(id, user)
  }

  async create(dto: CreateTaskDto, user: AuthUser) {
    await this.assertAssignee(dto.assignedTo)
    return this.prisma.task.create({
      data: {
        title: dto.title.trim(),
        description: dto.description || null,
        priority: dto.priority ?? 'MEDIUM',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedTo: dto.assignedTo ?? null,
        createdBy: user.id, // JWT-ээс; body-оос авахгүй
      },
      include,
    })
  }

  async update(id: number, dto: UpdateTaskDto, user: AuthUser) {
    const task = await this.load(id, user)
    this.assertOwnerOrAdmin(task, user) // хариуцагч засах эрхгүй
    await this.assertAssignee(dto.assignedTo)

    const data: Prisma.TaskUncheckedUpdateInput = {}
    if (dto.title !== undefined) data.title = dto.title.trim()
    if (dto.description !== undefined) data.description = dto.description || null
    if (dto.priority !== undefined) data.priority = dto.priority
    if (dto.status !== undefined) data.status = dto.status
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null
    if (dto.assignedTo !== undefined) data.assignedTo = dto.assignedTo

    return this.prisma.task.update({ where: { id }, data, include })
  }

  async setStatus(id: number, dto: UpdateStatusDto, user: AuthUser) {
    await this.load(id, user) // үүсгэгч, хариуцагч, ADMIN
    return this.prisma.task.update({ where: { id }, data: { status: dto.status }, include })
  }

  async remove(id: number, user: AuthUser) {
    const task = await this.load(id, user)
    this.assertOwnerOrAdmin(task, user)
    await this.prisma.task.delete({ where: { id } })
    return { success: true }
  }
}
