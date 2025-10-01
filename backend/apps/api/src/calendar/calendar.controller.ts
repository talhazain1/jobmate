import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { User } from '../auth/decorators/user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { CalendarProvider } from '@prisma/client';

@ApiTags('calendar')
@Controller('calendar')
@ApiBearerAuth()
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('auth-url')
  @ApiOperation({ summary: 'Get OAuth URL for calendar provider' })
  @Public()
  async getAuthUrl(@Query('provider') provider: CalendarProvider) {
    const authUrl = await this.calendarService.getAuthUrl(provider);
    return { authUrl };
  }

  @Post('connect')
  @ApiOperation({ summary: 'Connect calendar provider with auth code' })
  connectProvider(
    @User() user: any,
    @Body() body: { provider: CalendarProvider; authCode: string }
  ) {
    console.log('🔐 Calendar connect request:', { 
      userId: user?.dbUser?.id, 
      userEmail: user?.dbUser?.email,
      provider: body.provider,
      hasAuthCode: !!body.authCode 
    });
    return this.calendarService.connectProvider(user.dbUser.id, body.provider, body.authCode);
  }

  @Post('events')
  @ApiOperation({ summary: 'Create calendar event' })
  createEvent(@User() user: any, @Body() eventData: any) {
    return this.calendarService.createEvent(user.dbUser.id, eventData);
  }

  @Get('events')
  @ApiOperation({ summary: 'List calendar events' })
  listEvents(
    @User() user: any,
    @Query('timeMin') timeMin?: string,
    @Query('timeMax') timeMax?: string
  ) {
    return this.calendarService.listEvents(user.dbUser.id, timeMin, timeMax);
  }

  @Get('status')
  @ApiOperation({ summary: 'Check calendar connection status' })
  async getConnectionStatus(@User() user: any) {
    return this.calendarService.getConnectionStatus(user.dbUser.id);
  }

  @Get('debug-status')
  @ApiOperation({ summary: 'Debug calendar connection status' })
  @Public()
  async getDebugStatus(@Query('email') email?: string) {
    return this.calendarService.getDebugStatus(email);
  }
}
