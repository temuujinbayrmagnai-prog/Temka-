import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // CORS: зөвхөн тохируулсан frontend хаягаас хүсэлт хүлээн авна
  const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((s) => s.trim())
  app.enableCors({
    origin: (origin, cb) => {
      const ok = !origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) || origins.includes(origin)
      cb(null, ok)
    },
  })

  // DTO validation (class-validator)
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  // Swagger: http://localhost:3000/docs
  const config = new DocumentBuilder()
    .setTitle('Task Management System API')
    .setDescription('NestJS + MySQL REST API. Алдаа: 400, 401, 403, 404, 409, 429.')
    .setVersion('1.0')
    .addBearerAuth()
    .build()
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config))

  const port = Number(process.env.PORT ?? 3000)
  await app.listen(port)
  console.log(`API:     http://localhost:${port}`)
  console.log(`Swagger: http://localhost:${port}/docs`)
}
bootstrap()