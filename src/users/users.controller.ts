import { Body, Controller, ForbiddenException, Get, NotFoundException, Param, ParseIntPipe, Patch } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Role } from '@prisma/client'
import { IsEnum } from 'class-validator'
import { publicUser } from '../auth/auth.service'
import { AuthUser, CurrentUser, Roles } from '../common/decorators'
import { PrismaService } from '../prisma/prisma.service'

class UpdateRoleDto {
  @ApiProperty({ enum: Role })
  @IsEnum(Role)
  role: Role
}

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Хэрэглэгчдийн жагсаалт (ADMIN)' })
  @ApiResponse({ status: 403, description: 'ADMIN биш' })
  list() {
    return this.prisma.user.findMany({ select: publicUser, orderBy: { id: 'asc' } })
  }

  // ':id'-ээс өмнө зарлах ёстой
  @Get('assignees')
  @ApiOperation({ summary: 'Хариуцагч сонгох жагсаалт — зөвхөн нэр, ID' })
  assignees() {
    return this.prisma.user.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
  }

  @Get(':id')
  @ApiOperation({ summary: 'Хэрэглэгчийн мэдээлэл (ADMIN эсвэл өөрөө)' })
  @ApiResponse({ status: 403, description: 'Өөр хэрэглэгчийн мэдээлэл' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  async get(@Param('id', ParseIntPipe) id: number, @CurrentUser() me: AuthUser) {
    if (me.role !== 'ADMIN' && me.id !== id) throw new ForbiddenException('Танд эрх байхгүй')
    const user = await this.prisma.user.findUnique({ where: { id }, select: publicUser })
    if (!user) throw new NotFoundException('Хэрэглэгч олдсонгүй')
    return user
  }

  @Patch(':id/role')
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Эрх өөрчлөх (ADMIN)' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  async setRole(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    const exists = await this.prisma.user.findUnique({ where: { id } })
    if (!exists) throw new NotFoundException('Хэрэглэгч олдсонгүй')
    return this.prisma.user.update({ where: { id }, data: { role: dto.role }, select: publicUser })
  }
}
