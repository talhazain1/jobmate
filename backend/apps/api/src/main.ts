import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
const helmet = require('helmet');
const compression = require('compression');
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './core/errors/all-exceptions.filter';
import { LoggerService } from './core/logging/logger.service';
import { FirebaseAuthGuard } from './auth/firebase-auth.guard';
import { UsersService } from './users/users.service';
async function bootstrap() {
  console.log("Starting bootstrap...");
  console.log("Creating NestJS app...");
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'], // Enable all logging
  });

  console.log("Getting config service...");
  const configService = app.get(ConfigService);
  const logger = app.get(LoggerService);

  // Security middleware
  app.use(helmet());
  app.use(compression());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false, // Allow extra properties for multipart uploads
      transform: true,
      skipMissingProperties: true, // Skip validation for missing properties
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global auth guard
  app.useGlobalGuards(new FirebaseAuthGuard(app.get(Reflector), app.get(UsersService)));

  // CORS - Allow frontend origin
  const frontendOrigin = configService.get<string>('app.frontendOrigin') || 'http://localhost:3001';
  app.enableCors({
    origin: [frontendOrigin, 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept', 'Origin', 'X-Requested-With'],
    credentials: false, // Stateless auth
  });

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('JobMate API')
    .setDescription('Universal Daily Assistant API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = configService.get<number>('app.port') || 3000;
  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:3000/api`);
}

bootstrap();
