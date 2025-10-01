import { Controller, Get, Post, Query, Body, UseGuards, Req } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { CommitScheduleDto } from './dto/schedule.dto';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';

@Controller('schedule')
@UseGuards(FirebaseAuthGuard)
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Get('preview')
  async getPreview(@Query('uploadId') uploadId: string, @Req() req: any) {
    return this.scheduleService.getPreview(uploadId, req.user.uid);
  }

  @Post('commit')
  async commitSchedule(@Body() dto: CommitScheduleDto, @Req() req: any) {
    return this.scheduleService.commitSchedule(req.user.uid, dto);
  }
}