import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { AuthUser } from '../common/decorators'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // хугацаа дууссан token → 401
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    })
  }

  // Эрхийг token-оос бус DB-ээс авна → ADMIN эрх өөрчлөгдвөл шууд хүчинтэй болно.
  async validate(payload: { sub: number }): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true },
    })
    if (!user) throw new UnauthorizedException('Хэрэглэгч олдсонгүй')
    return user
  }
}
