import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RemindersService } from './reminders.service';
import { ReminderNotificationsService } from './reminder-notifications.service';
import { CreateReminderDto, UpdateReminderDto } from './dto/create-reminder.dto';
import { User } from '../auth/decorators/user.decorator';

@ApiTags('reminders')
@ApiBearerAuth()
@Controller('reminders')
export class RemindersController {
  constructor(
    private readonly reminders: RemindersService,
    private readonly reminderNotifications: ReminderNotificationsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a reminder' })
  @ApiResponse({ status: 201, description: 'Reminder created' })
  create(@User() u: any, @Body() dto: CreateReminderDto) {
    return this.reminders.create(u.dbUser.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List reminders' })
  @ApiResponse({ status: 200, description: 'Reminders list' })
  list(@User() u: any, @Query('projectId') projectId?: string) {
    return this.reminders.list(u.dbUser.id, projectId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update reminder' })
  update(@User() u: any, @Param('id') id: string, @Body() dto: UpdateReminderDto) {
    return this.reminders.update(u.dbUser.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete reminder' })
  remove(@User() u: any, @Param('id') id: string) {
    return this.reminders.remove(u.dbUser.id, id);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming reminders (next 24 hours)' })
  @ApiResponse({ status: 200, description: 'Upcoming reminders retrieved' })
  getUpcoming(@User() u: any) {
    return this.reminderNotifications.getUpcomingReminders(u.dbUser.id);
  }

  @Post(':id/notify')
  @ApiOperation({ summary: 'Send immediate notification for a reminder (testing)' })
  @ApiResponse({ status: 200, description: 'Notification sent' })
  sendNotification(@User() u: any, @Param('id') id: string) {
    return this.reminderNotifications.sendImmediateReminder(u.dbUser.id, id);
  }
} 