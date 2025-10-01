import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DatabaseService } from '../database/database.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private db: DatabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Basic health check' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  async check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'JobMate API',
      version: '1.0.0',
    };
  }

  @Public()
  @Get('detailed')
  @ApiOperation({ summary: 'Detailed health check' })
  @ApiResponse({ status: 200, description: 'Detailed health status' })
  async detailedCheck() {
    const checks = {
      database: 'unknown',
      timestamp: new Date().toISOString(),
    };

    try {
      await this.db.$queryRaw`SELECT 1`;
      checks.database = 'healthy';
    } catch (error) {
      checks.database = 'unhealthy';
    }

    return {
      status: checks.database === 'healthy' ? 'ok' : 'error',
      checks,
      service: 'JobMate API',
      version: '1.0.0',
    };
  }
}
