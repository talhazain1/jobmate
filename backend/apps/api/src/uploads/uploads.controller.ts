import { Controller, Post, Body, Get, Param, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';
import { User } from '../auth/decorators/user.decorator';

@ApiTags('uploads')
@Controller('uploads')
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('presign')
  @ApiOperation({ summary: 'Get presigned URL for file upload' })
  @ApiResponse({ status: 200, description: 'Presigned URL generated' })
  async presignUpload(
    @Body() body: { filename: string; contentType: string; projectId: string },
    @User() user: any,
  ) {
    return this.uploadsService.generatePresignedUrl(
      user.dbUser.id,
      body.projectId,
      body.filename,
      body.contentType,
    );
  }

  @Post('finalize')
  @ApiOperation({ summary: 'Finalize upload and trigger processing' })
  @ApiResponse({ status: 200, description: 'Upload finalized' })
  async finalizeUpload(
    @Body() body: { 
      uploadKey: string; 
      projectId: string; 
      isSchedule?: boolean;
      scheduleDate?: string;
      tz?: string;
    },
    @User() user: any,
  ) {
    return this.uploadsService.finalizeUpload(
      user.dbUser.id, 
      body.uploadKey, 
      body.projectId,
      body.scheduleDate,
      body.tz,
      body.isSchedule
    );
  }

  @Post()
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
    },
  }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload file directly' })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('projectId') projectId: string,
    @User() user: any,
    @Body('prompt') prompt?: string,
    @Body('isSchedule') isSchedule?: string,
    @Body('scheduleDate') scheduleDate?: string,
    @Body('tz') tz?: string,
  ) {
    console.log('Upload endpoint hit');
    console.log('File:', file ? `${file.originalname} (${file.size} bytes)` : 'undefined');
    console.log('ProjectId:', projectId);
    console.log('User:', user?.dbUser?.id);
    console.log('Prompt:', prompt);
    console.log('IsSchedule:', isSchedule);

    if (!file) {
      throw new BadRequestException('No file uploaded - check if file field name is correct');
    }

    if (!projectId) {
      throw new BadRequestException('Project ID is required');
    }

    if (!user?.dbUser?.id) {
      throw new BadRequestException('User authentication required');
    }

    return this.uploadsService.handleFileUpload(
      file, 
      user.dbUser.id, 
      projectId, 
      prompt,
      isSchedule === 'true',
      scheduleDate,
      tz
    );
  }

  @Post('test')
  @Public()
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
    },
  }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Test file upload' })
  async testUpload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
  ) {
    return {
      file: file ? {
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      } : null,
      body,
      message: 'Test upload endpoint reached'
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get upload details' })
  @ApiResponse({ status: 200, description: 'Upload details' })
  async getUpload(@Param('id') id: string, @User() user: any) {
    return this.uploadsService.getUpload(user.dbUser.id, id);
  }
} 