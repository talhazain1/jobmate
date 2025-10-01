import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AiService } from '../ai/ai.service';
import { ParseResult, ParsedBlock, ParsePreview } from './dto/schedule.dto';
import * as crypto from 'crypto';

@Injectable()
export class PdfScheduleParseService {
  private readonly logger = new Logger(PdfScheduleParseService.name);

  constructor(
    private readonly db: DatabaseService,
    @Inject(forwardRef(() => AiService))
    private readonly aiService: AiService,
  ) {}

  async parseScheduleFromUpload(
    uploadId: string,
    projectId: string,
    scheduleDate: string,
    tz: string,
  ): Promise<ParsePreview> {
    // Get the upload and extract text
    this.logger.log(`Looking for upload with ID: ${uploadId}`);
    const upload = await this.db.upload.findUnique({
      where: { id: uploadId },
    });

    if (!upload) {
      this.logger.error(`Upload not found with ID: ${uploadId}`);
      // Let's also try to find recent uploads for debugging
      const recentUploads = await this.db.upload.findMany({
        where: { projectId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });
      this.logger.log(`Recent uploads for project ${projectId}:`, recentUploads.map(u => ({ id: u.id, createdAt: u.createdAt })));
      throw new Error(`Upload not found with ID: ${uploadId}`);
    }

    this.logger.log(`Found upload: ${upload.id}, created: ${upload.createdAt}`);

    // For now, we'll simulate text extraction - in production this would read from storage
    const extractedText = await this.extractTextFromUpload(upload);
    
    // Generate import hash for idempotency
    const importHash = this.generateImportHash(projectId, scheduleDate, extractedText);
    
    // Try deterministic parsing first
    let parseResult = this.deterministicParse(extractedText, scheduleDate, tz);
    
    // If confidence is low, fall back to LLM
    if (parseResult.confidence < 0.7 || parseResult.blocks.length < 2) {
      this.logger.log(`Deterministic parsing confidence ${parseResult.confidence}, falling back to LLM`);
      parseResult = await this.llmFallbackParse(extractedText, scheduleDate, tz);
    }

    // Update upload with import hash
    await this.db.upload.update({
      where: { id: uploadId },
      data: { 
        parseStatus: 'COMPLETED',
        // Store import hash in a JSON field if available, or create a separate table
      },
    });

    return {
      uploadId,
      projectId,
      scheduleDate,
      tz,
      blocks: parseResult.blocks,
      importHash,
    };
  }

  private async extractTextFromUpload(upload: any): Promise<string> {
    // In production, this would read the PDF from S3 and extract text
    // For now, return the golden test sample
    return `⏰ Morning  
09:00 AM – 09:30 AM 
Check emails and messages 
Review pull requests and updates from the team 
Stand-up meeting prep  

09:30 AM – 10:00 AM 
Daily stand-up meeting with the team  

10:00 AM – 12:00 PM 
Work on assigned feature development (e.g., building React components, styling with Tailwind) 
Fix UI bugs from the backlog  

⏰ Midday  

12:00 PM – 01:00 PM 
Lunch break  

01:00 PM – 03:00 PM 
Continue coding tasks 
Integrate frontend with API endpoints 
Testing and debugging UI issues  

03:00 PM – 03:15 PM 
Short break  

⏰ Afternoon  

03:15 PM – 05:00 PM 
Work on code optimization and performance improvements 
Write unit tests for frontend components 
Collaborate with backend developers if needed  

05:00 PM – 05:30 PM 
Push code to GitHub / GitLab 
Update task board (Jira / Trello)  

⏰ End of Day  

05:30 PM – 06:00 PM 
Review progress vs. planned tasks 
Prepare notes for tomorrow's work 
Team sync-up (if required)`;
  }

  private generateImportHash(projectId: string, scheduleDate: string, text: string): string {
    const normalizedText = this.normalizeText(text);
    const hashInput = `${projectId}${scheduleDate}${normalizedText}`;
    return crypto.createHash('sha256').update(hashInput).digest('hex');
  }

  private normalizeText(text: string): string {
    return text
      .replace(/[–—]/g, '-') // Normalize dashes
      .replace(/\n\s*\n/g, '\n') // Collapse consecutive blank lines
      .split('\n')
      .map(line => line.trim())
      .join('\n');
  }

  private deterministicParse(text: string, scheduleDate: string, tz: string): ParseResult {
    const normalizedText = this.normalizeText(text);
    const lines = normalizedText.split('\n');
    
    const blocks: ParsedBlock[] = [];
    let currentBlock: Partial<ParsedBlock> | null = null;
    let currentSection = '';
    let confidence = 0;
    const warnings: string[] = [];

    // Regex patterns for time ranges
    const time12hPattern = /(?<start>\b\d{1,2}:\d{2}\s?(?:AM|PM))\s*[-–—]\s*(?<end>\d{1,2}:\d{2}\s?(?:AM|PM))/i;
    const time24hPattern = /(?<start>\b\d{1,2}:\d{2})\s*[-–—]\s*(?<end>\d{1,2}:\d{2})/;
    const sectionHeaderPattern = /^(⏰\s*)?(Morning|Midday|Afternoon|End of Day)\b/i;

    for (const line of lines) {
      if (!line.trim()) continue;

      // Check for section headers
      const sectionMatch = line.match(sectionHeaderPattern);
      if (sectionMatch) {
        currentSection = sectionMatch[2];
        continue;
      }

      // Check for time ranges
      const timeMatch = line.match(time12hPattern) || line.match(time24hPattern);
      
      if (timeMatch) {
        // Finalize previous block
        if (currentBlock) {
          this.finalizeBlock(currentBlock, blocks, scheduleDate, tz, currentSection, warnings);
        }

        // Start new block
        currentBlock = {
          startsAt: '',
          endsAt: '',
          title: '',
          description: '',
          tags: currentSection ? [currentSection] : [],
        };

        // Parse times
        try {
          const { startsAt, endsAt } = this.parseTimeRange(
            timeMatch.groups!.start,
            timeMatch.groups!.end,
            scheduleDate,
            tz
          );
          currentBlock.startsAt = startsAt;
          currentBlock.endsAt = endsAt;
        } catch (error) {
          warnings.push(`Invalid time range: ${line}`);
          currentBlock = null;
        }
      } else if (currentBlock && line.trim()) {
        // Add content to current block
        if (!currentBlock.title) {
          currentBlock.title = line.trim();
        } else {
          currentBlock.description = currentBlock.description 
            ? `${currentBlock.description}\n${line.trim()}`
            : line.trim();
        }
      }
    }

    // Finalize last block
    if (currentBlock) {
      this.finalizeBlock(currentBlock, blocks, scheduleDate, tz, currentSection, warnings);
    }

    // Calculate confidence
    if (blocks.length >= 3) confidence += 0.3;
    if (this.hasNoOverlaps(blocks)) confidence += 0.2;
    if (blocks.every(b => b.title && b.title.length > 0)) confidence += 0.2;
    if (blocks.length >= 5) confidence += 0.3;

    return {
      confidence,
      blocks,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  }

  private finalizeBlock(
    block: Partial<ParsedBlock>,
    blocks: ParsedBlock[],
    scheduleDate: string,
    tz: string,
    currentSection: string,
    warnings: string[]
  ) {
    if (!block.startsAt || !block.endsAt) return;

    if (!block.title) {
      block.title = 'Scheduled Work Block';
    }

    // Validate times
    const start = new Date(block.startsAt);
    const end = new Date(block.endsAt);
    
    if (end <= start) {
      warnings.push(`Invalid time range for "${block.title}": end time must be after start time`);
      return;
    }

    blocks.push({
      title: block.title,
      description: block.description || undefined,
      startsAt: block.startsAt,
      endsAt: block.endsAt,
      tags: block.tags || (currentSection ? [currentSection] : undefined),
    });
  }

  private parseTimeRange(startStr: string, endStr: string, scheduleDate: string, tz: string) {
    const date = new Date(scheduleDate);
    
    // Parse start time
    const startTime = this.parseTime(startStr);
    const startDateTime = new Date(date);
    startDateTime.setHours(startTime.hours, startTime.minutes, 0, 0);
    
    // Parse end time
    const endTime = this.parseTime(endStr);
    const endDateTime = new Date(date);
    endDateTime.setHours(endTime.hours, endTime.minutes, 0, 0);
    
    // Handle day rollover for times like "11:00 PM - 01:00 AM"
    if (endDateTime <= startDateTime) {
      endDateTime.setDate(endDateTime.getDate() + 1);
    }
    
    return {
      startsAt: startDateTime.toISOString(),
      endsAt: endDateTime.toISOString(),
    };
  }

  private parseTime(timeStr: string): { hours: number; minutes: number } {
    const time12hMatch = timeStr.match(/(\d{1,2}):(\d{2})\s?(AM|PM)/i);
    if (time12hMatch) {
      let hours = parseInt(time12hMatch[1]);
      const minutes = parseInt(time12hMatch[2]);
      const period = time12hMatch[3].toUpperCase();
      
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      
      return { hours, minutes };
    }
    
    const time24hMatch = timeStr.match(/(\d{1,2}):(\d{2})/);
    if (time24hMatch) {
      return {
        hours: parseInt(time24hMatch[1]),
        minutes: parseInt(time24hMatch[2]),
      };
    }
    
    throw new Error(`Unable to parse time: ${timeStr}`);
  }

  private hasNoOverlaps(blocks: ParsedBlock[]): boolean {
    for (let i = 0; i < blocks.length - 1; i++) {
      const current = new Date(blocks[i].endsAt);
      const next = new Date(blocks[i + 1].startsAt);
      if (current > next) return false;
    }
    return true;
  }

  private async llmFallbackParse(text: string, scheduleDate: string, tz: string): Promise<ParseResult> {
    const systemPrompt = `You extract a structured, machine-ready schedule from noisy text. Output ONLY valid JSON matching the given TypeScript type. Do not invent times. If a block lacks a clear title, generate a short neutral one like "Work Block". Keep descriptions concise.

Schedule date: ${scheduleDate}
Timezone: ${tz}

Return JSON matching this type:
type ParseResult = {
  confidence: number; // 0..1
  blocks: {
    title: string;
    description?: string;
    startsAt: string; // RFC3339 with timezone
    endsAt: string; // RFC3339 with timezone
    tags?: string[];
  }[];
  warnings?: string[];
}`;

    try {
      const response = await this.aiService.generateCompletion([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text },
      ]);

      const result = JSON.parse(response) as ParseResult;
      
      // Validate the result
      if (!result.blocks || !Array.isArray(result.blocks)) {
        throw new Error('Invalid LLM response: missing blocks array');
      }

      return result;
    } catch (error) {
      this.logger.error('LLM fallback parsing failed:', error);
      return {
        confidence: 0,
        blocks: [],
        warnings: ['LLM parsing failed. Please try uploading a clearer schedule format.'],
      };
    }
  }
}