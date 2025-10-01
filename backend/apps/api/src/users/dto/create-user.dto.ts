import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole, SubscriptionTier } from '@prisma/client';

export class CreateUserDto {
  @ApiProperty({ description: 'User email address' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'User display name' })
  @IsOptional()
  @IsString()
  displayName?: string;

  @ApiProperty({ description: 'Firebase UID' })
  @IsString()
  firebaseUid: string;

  @ApiPropertyOptional({ description: 'User role', enum: UserRole, default: UserRole.USER })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole = UserRole.USER;

  @ApiPropertyOptional({ description: 'Subscription tier', enum: SubscriptionTier, default: SubscriptionTier.BASIC })
  @IsOptional()
  @IsEnum(SubscriptionTier)
  tier?: SubscriptionTier = SubscriptionTier.BASIC;
}
