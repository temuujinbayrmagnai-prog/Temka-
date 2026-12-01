import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger'
import { Priority, TaskStatus } from '@prisma/client'
import { Type } from 'class-transformer'
import { IsDateString, IsEnum, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'

export class CreateTaskDto {
  @ApiProperty({ example: 'Login page хөгжүүлэх' })
  @IsString() @IsNotEmpty({ message: 'Даалгаврын нэр заавал бөглөнө' }) @MaxLength(255)
  title: string

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  description?: string

  @ApiPropertyOptional({ enum: Priority, default: 'MEDIUM' })
  @IsOptional() @IsEnum(Priority)
  priority?: Priority

  @ApiPropertyOptional({ example: '2026-12-31T09:00:00.000Z' })
  @IsOptional() @IsDateString()
  dueDate?: string

  @ApiPropertyOptional({ example: 2, description: 'Хариуцагчийн user ID' })
  @IsOptional() @IsInt()
  assignedTo?: number
}

// PATCH /tasks/:id — бүх талбар заавал биш; null явуулбал талбарыг цэвэрлэнэ
export class UpdateTaskDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @IsNotEmpty() @MaxLength(255)
  title?: string

  @ApiPropertyOptional() @IsOptional() @IsString()
  description?: string | null

  @ApiPropertyOptional({ enum: Priority }) @IsOptional() @IsEnum(Priority)
  priority?: Priority

  @ApiPropertyOptional({ enum: TaskStatus }) @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus

  @ApiPropertyOptional() @IsOptional() @IsDateString()
  dueDate?: string | null

  @ApiPropertyOptional() @IsOptional() @IsInt()
  assignedTo?: number | null
}

export class UpdateStatusDto {
  @ApiProperty({ enum: TaskStatus })
  @IsEnum(TaskStatus)
  status: TaskStatus
}

export class ListTasksQuery {
  @ApiPropertyOptional({ description: 'Нэрээр хайх' })
  @IsOptional() @IsString()
  search?: string

  @ApiPropertyOptional({ enum: TaskStatus }) @IsOptional() @IsEnum(TaskStatus)
  status?: TaskStatus

  @ApiPropertyOptional({ enum: Priority }) @IsOptional() @IsEnum(Priority)
  priority?: Priority

  @ApiPropertyOptional({ description: 'Хариуцагчийн ID' })
  @IsOptional() @Type(() => Number) @IsInt()
  assignedTo?: number

  @ApiPropertyOptional({ enum: ['createdAt', 'dueDate'], default: 'createdAt' })
  @IsOptional() @IsIn(['createdAt', 'dueDate'])
  sortBy?: 'createdAt' | 'dueDate'

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional() @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc'

  @ApiPropertyOptional({ default: 1 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number

  @ApiPropertyOptional({ default: 10 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit?: number
}
