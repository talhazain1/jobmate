import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerModuleOptions } from '@nestjs/throttler';
import { BullModule, BullRootModuleOptions } from '@nestjs/bull';
import { ScheduleModule as NestScheduleModule } from '@nestjs/schedule';
import { PassportModule } from '@nestjs/passport';
import { MulterModule } from '@nestjs/platform-express';

import { envSchema } from './config/env.schema';
import configuration from './config/configuration';
import { DatabaseService } from './database/database.service';
import { LoggerService } from './core/logging/logger.service';
import { UsersService } from './users/users.service';
// Auth Module
import { FirebaseStrategy } from './auth/firebase.strategy';
import { FirebaseAuthGuard } from './auth/firebase-auth.guard';

// Feature Modules
import { HealthModule } from './health/health.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { NotesModule } from './notes/notes.module';
import { LogsModule } from './logs/logs.module';
import { AiModule } from './ai/ai.module';
import { CalendarModule } from './calendar/calendar.module';
import { BillingModule } from './billing/billing.module';
import { ProfileModule } from './profile/profile.module';
import { NotificationsModule } from './notifications/notifications.module';
import { TasksModule } from './tasks/tasks.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { RemindersModule } from './reminders/reminders.module';
import { UploadsModule } from './uploads/uploads.module';
import { ScheduleModule } from './schedule/schedule.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envSchema,
    }),

    // Rate limiting
    ThrottlerModule.forRootAsync({
      useFactory: (): ThrottlerModuleOptions => ({
        throttlers: [{
          ttl: 60,
          limit: 100,
        }],
      }),
    }),

    // Redis/BullMQ
    BullModule.forRootAsync({
      useFactory: (): BullRootModuleOptions => ({
        redis: {
          host: 'localhost',
          port: 6379,
        },
      }),
    }),

    // Scheduling
    NestScheduleModule.forRoot(),

    // Passport
    PassportModule.register({ defaultStrategy: 'firebase' }),

    // File uploads
    MulterModule.register({
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
      },
    }),

    // Feature modules
    HealthModule,
    UsersModule,
    ProjectsModule,
    NotesModule,
    LogsModule,
    AiModule,
    CalendarModule,
    BillingModule,
    ProfileModule,
    NotificationsModule,
    TasksModule,
    WebhooksModule,
    RemindersModule,
    UploadsModule,
    ScheduleModule,
  ],
  providers: [
    DatabaseService,
    LoggerService,
    FirebaseStrategy,
    FirebaseAuthGuard,
    UsersService, // Make UsersService globally available
  ],
  exports: [
    UsersService, // Export UsersService so it can be used by the global guard
  ],
})
export class AppModule {}
