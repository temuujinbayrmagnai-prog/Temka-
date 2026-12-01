import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { PrismaService } from '../prisma/prisma.service'
import { LoginDto, RegisterDto } from './dto'

// password_hash хэзээ ч response-д гарахгүй
export const publicUser = { id: true, name: true, email: true, role: true, createdAt: true } as const

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) throw new BadRequestException('Нууц үг таарахгүй байна')
    const email = dto.email.trim().toLowerCase()
    const exists = await this.prisma.user.findUnique({ where: { email } })
    if (exists) throw new ConflictException('Энэ email бүртгэлтэй байна')

    return this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash: await bcrypt.hash(dto.password, 10),
        role: 'USER', // анхны эрх USER
      },
      select: publicUser,
    })
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } })
    const ok = user && (await bcrypt.compare(dto.password, user.passwordHash))
    if (!user || !ok) throw new UnauthorizedException('Email эсвэл нууц үг буруу байна')

    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role })
    return { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } }
  }

  me(id: number) {
    return this.prisma.user.findUnique({ where: { id }, select: publicUser })
  }
}
