import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import { AuthUser, CurrentUser, Public } from '../common/decorators'
import { AuthService } from './auth.service'
import { LoginDto, RegisterDto } from './dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Бүртгүүлэх (Public). Анхны эрх USER' })
  @ApiResponse({ status: 201, description: 'Хэрэглэгч үүслээ' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / нууц үг таарахгүй' })
  @ApiResponse({ status: 409, description: 'Email давхцсан' })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto)
  }

  // Brute-force-оос хамгаалах: минутад 5 оролдлого
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'JWT access token авах (Public)' })
  @ApiResponse({ status: 200, description: '{ accessToken, user }' })
  @ApiResponse({ status: 401, description: 'Email эсвэл нууц үг буруу' })
  @ApiResponse({ status: 429, description: 'Хэт олон оролдлого' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto)
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: 'Өөрийн мэдээлэл' })
  @ApiResponse({ status: 401, description: 'Token хүчингүй' })
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id)
  }
}
