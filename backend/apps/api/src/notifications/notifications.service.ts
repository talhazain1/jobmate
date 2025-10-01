import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { templates } from './templates';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly db: DatabaseService,
  ) {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: this.config.get<string>('firebase.projectId'),
          clientEmail: this.config.get<string>('firebase.clientEmail'),
          privateKey: this.config.get<string>('firebase.privateKey'),
        }),
      });
    }
  }

  async sendTemplatePush(userId: string, key: keyof typeof templates, vars?: Record<string, any>) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) return;

    // In a real app, we'd store FCM tokens per user. Stub token fetch:
    const fcmToken = (user as any).fcmToken as string | undefined;
    if (!fcmToken) {
      this.logger.warn(`No FCM token for user ${userId}`);
      return;
    }

    const { title, body } = templates[key](vars);

    await admin.messaging().send({
      token: fcmToken,
      notification: { title, body },
      data: { key, ...(vars ?? {}) },
    });

    await this.db.notification.create({
      data: {
        userId,

        title,
        body,
        sentAt: new Date(),
        metaJson: { key, vars },
      },
    });
  }

  async sendNotification(userId: string, channel: 'PUSH' | 'EMAIL' | 'SMS', notification: {
    title: string;
    body: string;
    data?: any;
  }) {
    // Enforce Australian greeting style - this is non-negotiable
    const enforcedTitle = this.enforceAustralianGreeting(notification.title);
    
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) {
      this.logger.warn(`User ${userId} not found for notification`);
      return;
    }

    try {
      switch (channel) {
        case 'PUSH':
          await this.sendPushNotification(userId, {
            title: enforcedTitle,
            body: notification.body,
            data: notification.data,
          });
          break;
        case 'EMAIL':
          await this.sendEmailNotification(userId, {
            title: enforcedTitle,
            body: notification.body,
            data: notification.data,
          });
          break;
        case 'SMS':
          await this.sendSmsNotification(userId, {
            title: enforcedTitle,
            body: notification.body,
            data: notification.data,
          });
          break;
      }

      // Log notification in database
      await this.db.notification.create({
        data: {
          userId,
          title: enforcedTitle,
          body: notification.body,
          sentAt: new Date(),
          metaJson: { channel, ...notification.data },
        },
      });

    } catch (error) {
      this.logger.error(`Failed to send ${channel} notification to user ${userId}:`, error);
      
      // Log failed notification
      await this.db.notification.create({
        data: {
          userId,
          title: enforcedTitle,
          body: notification.body,
          metaJson: { channel, error: error.message, ...notification.data },
        },
      });
    }
  }

  private enforceAustralianGreeting(title: string): string {
    const greetingPattern = /^(Hey mate!|G'day Mate,)\s/i;
    
    // Check if title already starts with the required greeting pattern
    if (greetingPattern.test(title)) {
      return title;
    }
    
    // Reject if rule fails - this is mandatory
    throw new Error(`Push notification title must start with "Hey mate!" or "G'day Mate," - got: "${title}"`);
  }

  // Validate greeting prefix - used for testing
  static validateGreetingPrefix(title: string): boolean {
    const greetingPattern = /^(Hey mate!|G'day Mate,)\s/;
    return greetingPattern.test(title);
  }

  private async sendPushNotification(userId: string, notification: any) {
    const user = await this.db.user.findUnique({ where: { id: userId } });
    if (!user) return;

    // In a real app, we'd store FCM tokens per user
    const fcmToken = (user as any).fcmToken as string | undefined;
    if (!fcmToken) {
      this.logger.warn(`No FCM token for user ${userId}`);
      return;
    }

    await admin.messaging().send({
      token: fcmToken,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: notification.data ? JSON.parse(JSON.stringify(notification.data)) : {},
    });
  }

  private async sendEmailNotification(userId: string, notification: any) {
    // Email notification implementation would go here
    // For now, just log it
    this.logger.log(`Email notification for user ${userId}: ${notification.title}`);
  }

  private async sendSmsNotification(userId: string, notification: any) {
    // SMS notification implementation would go here
    // For now, just log it
    this.logger.log(`SMS notification for user ${userId}: ${notification.title}`);
  }

  // Public method for external use
  async sendPushNotificationPublic(userId: string, notification: {
    title: string;
    body: string;
    data?: any;
  }) {
    return this.sendNotification(userId, 'PUSH', notification);
  }

  // Unit test method to verify greeting enforcement
  testGreetingEnforcement(title: string): string {
    return this.enforceAustralianGreeting(title);
  }

  // Get recent notifications for a user
  async getRecentNotifications(userId: string, limit: number = 10) {
    return this.db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
} 