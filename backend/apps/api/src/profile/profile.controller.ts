import { Controller, Get, Patch, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { User } from '../auth/decorators/user.decorator';

@ApiTags('profile')
@Controller('profile')
@ApiBearerAuth()
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get user profile' })
  getProfile(@User() user: any) {
    return this.profileService.getProfile(user.uid);
  }

  @Patch()
  @ApiOperation({ summary: 'Update user profile' })
  updateProfile(
    @User() user: any,
    @Body() updates: { displayName?: string }
  ) {
    return this.profileService.updateProfile(user.uid, updates);
  }

  @Get('subscription')
  @ApiOperation({ summary: 'Get subscription status' })
  getSubscriptionStatus(@User() user: any) {
    return this.profileService.getSubscriptionStatus(user.uid);
  }

  @Patch('notifications')
  @ApiOperation({ summary: 'Update notification preferences' })
  updateNotificationPreferences(
    @User() user: any,
    @Body() preferences: any
  ) {
    return this.profileService.updateNotificationPreferences(user.uid, preferences);
  }
}
