import { Controller, Post, Body, Get, Param, Patch, UseGuards, UseInterceptors, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from '@application/auth/decorators/roles.decorator';
import { Role } from '@domain/entities/enums/role.enum';
import { RolesGuard } from '@application/auth/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import { ResponseService } from '@application/services/response.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';
import { ReviewService } from '@application/review/review.service';
import { SubmitReviewDto, DecideReviewDto } from '@api/dto/review/review.dto';
import { LoggingInterceptor } from '@application/interceptors/logging.interceptor';
import { Review } from '@domain/entities/Review/Review';
import { AuthenticatedRequest } from '@application/interfaces/authenticated-request.interface';

@ApiTags('review')
@Controller({ path: 'review', version: '1' })
@UseInterceptors(LoggingInterceptor)
export class ReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly responseService: ResponseService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post()
  @ApiOperation({ summary: 'Submit an entity for admin review (e.g. parsed menu)' })
  @ApiResponse({ status: 201, description: 'Review submitted', type: Review })
  async submitReview(
    @Body() dto: SubmitReviewDto,
    @Request() req: AuthenticatedRequest
  ): Promise<SuccessResponseDto<Review>> {
    const review = await this.reviewService.submitReview(dto, req.user.id);
    return this.responseService.created(review, 'Review submitted successfully');
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Get('pending')
  @ApiOperation({ summary: 'Get all pending reviews (Admin)' })
  @ApiResponse({ status: 200, description: 'Pending reviews retrieved', type: [Review] })
  async getPendingReviews(): Promise<SuccessResponseDto<Review[]>> {
    const reviews = await this.reviewService.getPendingReviews();
    return this.responseService.retrieved(reviews, 'Pending reviews retrieved');
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a review (Admin)' })
  @ApiResponse({ status: 200, description: 'Review approved', type: Review })
  async approveReview(
    @Param('id') id: string,
    @Body() dto: DecideReviewDto,
    @Request() req: AuthenticatedRequest
  ): Promise<SuccessResponseDto<Review>> {
    const review = await this.reviewService.approveReview(id, req.user.id, dto.notes);
    return this.responseService.retrieved(review, 'Review approved successfully');
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a review (Admin)' })
  @ApiResponse({ status: 200, description: 'Review rejected', type: Review })
  async rejectReview(
    @Param('id') id: string,
    @Body() dto: DecideReviewDto,
    @Request() req: AuthenticatedRequest
  ): Promise<SuccessResponseDto<Review>> {
    const review = await this.reviewService.rejectReview(id, req.user.id, dto.notes);
    return this.responseService.retrieved(review, 'Review rejected successfully');
  }
}
