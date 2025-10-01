import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { User } from '../auth/decorators/user.decorator';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Create Stripe checkout session' })
  @ApiBearerAuth()
  async checkout(@User() u: any, @Body() body: { priceId: string }) {
    return this.billing.createCheckout(u.uid, body.priceId);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  async webhook(@Headers('stripe-signature') sig: string, @Body() raw: any) {
    const event = this.billing.getWebhookEvent(sig, Buffer.from(JSON.stringify(raw)));
    return { received: true, type: event.type };
  }
} 