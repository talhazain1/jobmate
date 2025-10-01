import { IsString, IsOptional, IsDateString, IsArray, ValidateNested, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ParsedBlock {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  startsAt: string; // RFC3339 with timezone

  @IsDateString()
  endsAt: string; // RFC3339 with timezone

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class ParseResult {
  @IsNumber()
  @Min(0)
  @Max(1)
  confidence: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParsedBlock)
  blocks: ParsedBlock[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  warnings?: string[];
}

export class ParsePreview {
  @IsString()
  uploadId: string;

  @IsString()
  projectId: string;

  @IsDateString()
  scheduleDate: string; // ISO day

  @IsString()
  tz: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParsedBlock)
  blocks: ParsedBlock[];

  @IsOptional()
  @IsString()
  importHash?: string;
}

export class EditedBlock {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  startsAt: string;

  @IsDateString()
  endsAt: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class CommitScheduleDto {
  @IsString()
  uploadId: string;

  @IsString()
  projectId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EditedBlock)
  blocks: EditedBlock[];

  @IsOptional()
  dryRun?: boolean;
}

export class ScheduleImportResult {
  createdEvents: any[];
  createdReminders: any[];
  importHash: string;
}