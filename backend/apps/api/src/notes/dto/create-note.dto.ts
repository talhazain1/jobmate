import { IsString, IsOptional, IsDateString, IsEnum, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum NoteKind {
  TEXT = 'TEXT',
  VOICE = 'VOICE',
  AI = 'AI',
}

export class CreateNoteDto {
  @ApiProperty({ description: 'Project ID' })
  @IsString()
  projectId: string;

  @ApiProperty({ description: 'Content (text or JSON string for AI/voice payloads)' })
  @IsString()
  content: string;

  @ApiProperty({ enum: NoteKind, description: 'Note kind' })
  @IsEnum(NoteKind)
  type: NoteKind;

  @ApiPropertyOptional({ description: 'Optional date (defaults to now)' })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiPropertyOptional({ description: 'Tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Audio file path for voice notes' })
  @IsOptional()
  @IsString()
  audioPath?: string;
}

export class ListNotesQueryDto {
  @ApiPropertyOptional({ description: 'Project ID' })
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional({ description: 'Date (ISO)' })
  @IsOptional()
  @IsDateString()
  date?: string;
} 