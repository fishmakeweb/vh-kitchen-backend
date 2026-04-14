import { Controller, Post, UseInterceptors, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SeedService } from '@application/seed/seed.service';
import { ResponseService } from '@application/services/response.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';
import { LoggingInterceptor } from '@application/interceptors/logging.interceptor';

@ApiTags('seed')
@Controller({ path: 'seed', version: '1' })
@UseInterceptors(LoggingInterceptor)
export class SeedController {
  constructor(
    private readonly seedService: SeedService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Seed database with comprehensive test data (Development Only)' })
  @ApiResponse({ status: 201, description: 'Seeding completed successfully' })
  async seedData(): Promise<SuccessResponseDto<{ message: string, timestamp: Date }>> {
    // Basic protection against accidental staging/production usage
    if (process.env.NODE_ENV === 'production') {
      return this.responseService.success('Seeding is disabled in production environments');
    }

    const result = await this.seedService.seedData();
    return this.responseService.created(result, 'Seeding completed successfully');
  }
}
