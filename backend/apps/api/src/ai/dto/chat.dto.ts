import { IsString, IsArray, IsOptional, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ChatMessageRole {
  SYSTEM = 'system',
  USER = 'user',
  ASSISTANT = 'assistant',
}

export class ChatMessage {
  @ApiProperty({ description: 'Message role', enum: ChatMessageRole })
  @IsEnum(ChatMessageRole)
  role: ChatMessageRole;

  @ApiProperty({ description: 'Message content' })
  @IsString()
  content: string;
}

export class DateRange {
  @ApiProperty({ description: 'Start date in ISO format' })
  @IsString()
  from: string;

  @ApiProperty({ description: 'End date in ISO format' })
  @IsString()
  to: string;
}

export class ChatContext {
  @ApiPropertyOptional({ description: 'Note IDs for context' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  noteIds?: string[];

  @ApiPropertyOptional({ description: 'Upload IDs for context' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  uploadIds?: string[];

  @ApiPropertyOptional({ description: 'Date range for context filtering', type: DateRange })
  @IsOptional()
  dateRange?: DateRange;
}

export class ChatRequestDto {
  @ApiProperty({ description: 'Array of chat messages', type: [ChatMessage] })
  @IsArray()
  messages: ChatMessage[];

  @ApiPropertyOptional({ description: 'Project ID for context' })
  @IsOptional()
  @IsString()
  projectId?: string;

  @ApiPropertyOptional({ description: 'Context for RAG', type: ChatContext })
  @IsOptional()
  context?: ChatContext;

  @ApiPropertyOptional({ description: 'Allowed tools for this chat' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  toolsAllowed?: string[];

  @ApiPropertyOptional({ description: 'Temperature for AI response' })
  @IsOptional()
  temperature?: number;
}

export class ChatResponseDto {
  @ApiProperty({ description: 'AI response message' })
  message: string;

  @ApiPropertyOptional({ description: 'Tool results from AI execution' })
  toolResults?: any[];

  @ApiPropertyOptional({ description: 'Created entities from tools' })
  createdEntities?: any;

  @ApiPropertyOptional({ description: 'Usage statistics' })
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}
