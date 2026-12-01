import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator'

export class RegisterDto {
  @ApiProperty({ example: 'Test User' })
  @IsString() @IsNotEmpty({ message: 'Нэр заавал бөглөнө' }) @MaxLength(100)
  name: string

  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Email хаяг буруу байна' }) @MaxLength(255)
  email: string

  @ApiProperty({ example: 'UserPass123!', minLength: 8 })
  @IsString() @MinLength(8, { message: 'Нууц үг 8-аас доошгүй тэмдэгттэй байна' }) @MaxLength(72)
  password: string

  @ApiProperty({ example: 'UserPass123!' })
  @IsString()
  confirmPassword: string
}

export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail({}, { message: 'Email хаяг буруу байна' })
  email: string

  @ApiProperty({ example: 'UserPass123!' })
  @IsString() @IsNotEmpty()
  password: string
}
