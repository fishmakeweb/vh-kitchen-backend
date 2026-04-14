import { Controller, Get, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from '@application/auth/decorators/roles.decorator';
import { Role } from '@domain/entities/enums/role.enum';
import { RolesGuard } from '@application/auth/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import { ResponseService } from '@application/services/response.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';
import { AnalyticsService } from '@application/analytics/analytics.service';
import { LoggingInterceptor } from '@application/interceptors/logging.interceptor';

@ApiTags('analytics')
@Controller({ path: 'analytics', version: '1' })
@UseInterceptors(LoggingInterceptor)
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly responseService: ResponseService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('dashboard')
  @ApiOperation({ summary: 'Get business analytics dashboard (Admin)' })
  @ApiResponse({ status: 200, description: 'Returns dashboard metrics' })
  async getDashboard(): Promise<SuccessResponseDto<any>> {
    const metrics = await this.analyticsService.getDashboardMetrics();
    return this.responseService.retrieved(metrics, 'Analytics metrics retrieved successfully');
  }
}
