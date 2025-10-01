import { Controller, Post, Body, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { BillingService } from '../billing/billing.service';
import { DatabaseService } from '../database/database.service';
import { User } from '../auth/decorators/user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(
    private readonly billing: BillingService,
    private readonly db: DatabaseService,
  ) {}

  @Post('stripe')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  @Public()
  async stripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Body() payload: any,
  ) {
    try {
      const event = this.billing.getWebhookEvent(signature, Buffer.from(JSON.stringify(payload)));
      
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdate(event.data.object);
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionCancellation(event.data.object);
          break;
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }

      return { received: true };
    } catch (error) {
      console.error('Webhook error:', error);
      throw error;
    }
  }

  @Post('fcm-token')
  @ApiOperation({ summary: 'Register FCM token for push notifications' })
  async registerFcmToken(
    @User() user: any,
    @Body() body: { token: string },
  ) {
    // In a real app, store FCM token in user profile or separate table
    await this.db.user.update({
      where: { firebaseUid: user.uid },
      data: { 
        notifPrefs: {
          ...(user.notifPrefs || {}),
          fcmToken: body.token,
        }
      },
    });

    return { success: true };
  }

  private async handleSubscriptionUpdate(subscription: any) {
    const userId = subscription.metadata?.userId;
    if (!userId) return;

    await this.db.subscription.upsert({
      where: { userId },
      update: {
        status: subscription.status.toUpperCase(),
        tier: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_PREMIUM 
          ? 'PREMIUM' : 'BASIC',
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
      create: {
        userId,
        status: subscription.status.toUpperCase(),
        tier: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_PREMIUM 
          ? 'PREMIUM' : 'BASIC',
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
        limits: {
          aiCallsPerDay: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_PREMIUM ? 100 : 10,
          fileUploadsPerDay: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_PREMIUM ? 10 : 1,
          pdfExportsPerMonth: subscription.items.data[0]?.price.id === process.env.STRIPE_PRICE_PREMIUM ? 50 : 0,
        },
      },
    });
  }

  private async handleSubscriptionCancellation(subscription: any) {
    const userId = subscription.metadata?.userId;
    if (!userId) return;

    await this.db.subscription.update({
      where: { userId },
      data: {
        status: 'CANCELLED',
        currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      },
    });
  }
}
