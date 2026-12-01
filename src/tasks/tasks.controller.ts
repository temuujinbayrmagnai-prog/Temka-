import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { AuthUser, CurrentUser } from '../common/decorators'
import { CreateTaskDto, ListTasksQuery, UpdateStatusDto, UpdateTaskDto } from './dto'
import { TasksService } from './tasks.service'

@ApiTags('tasks')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Token байхгүй / хүчингүй' })
@Controller('tasks')
export class TasksController {
  constructor(private tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'Жагсаалт: хайлт, filter, эрэмбэ, pagination' })
  list(@Query() q: ListTasksQuery, @CurrentUser() user: AuthUser) {
    return this.tasks.list(q, user)
  }

  // ':id'-ээс өмнө зарлах ёстой
  @Get('stats')
  @ApiOperation({ summary: 'Dashboard статистик (USER: өөрийнх, ADMIN: нийт)' })
  stats(@CurrentUser() user: AuthUser) {
    return this.tasks.stats(user)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Дэлгэрэнгүй' })
  @ApiResponse({ status: 403, description: 'Хандах эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  get(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.get(id, user)
  }

  @Post()
  @ApiOperation({ summary: 'Үүсгэх (анхны төлөв TODO, createdBy = JWT)' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / хариуцагч бүртгэлгүй' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasks.create(dto, user)
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Засварлах (үүсгэгч, ADMIN)' })
  @ApiResponse({ status: 403, description: 'Засах эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto, @CurrentUser() user: AuthUser) {
    return this.tasks.update(id, dto, user)
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Төлөв өөрчлөх (үүсгэгч, хариуцагч, ADMIN)' })
  @ApiResponse({ status: 403, description: 'Эрхгүй' })
  setStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto, @CurrentUser() user: AuthUser) {
    return this.tasks.setStatus(id, dto, user)
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Устгах (үүсгэгч, ADMIN)' })
  @ApiResponse({ status: 403, description: 'Устгах эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.tasks.remove(id, user)
  }
}
