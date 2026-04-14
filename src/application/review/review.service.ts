import { Injectable, NotFoundException } from '@nestjs/common';
import { Review } from '@domain/entities/Review/Review';
import { v4 as uuidv4 } from 'uuid';
import { SubmitReviewDto, DecideReviewDto } from '@api/dto/review/review.dto';

@Injectable()
export class ReviewService {
  private reviews: Review[] = [];

  async submitReview(dto: SubmitReviewDto, requestedBy: string): Promise<Review> {
    const review = new Review(
      uuidv4(),
      dto.entityType,
      dto.entityId,
      dto.content,
      'PENDING',
      requestedBy
    );
    this.reviews.push(review);
    return review;
  }

  async getPendingReviews(): Promise<Review[]> {
    return this.reviews.filter(r => r.status === 'PENDING');
  }

  async getReviewById(id: string): Promise<Review> {
    const review = this.reviews.find(r => r.id === id);
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async approveReview(id: string, adminId: string, notes?: string): Promise<Review> {
    const review = await this.getReviewById(id);
    review.approve(adminId, notes);
    return review;
  }

  async rejectReview(id: string, adminId: string, notes?: string): Promise<Review> {
    const review = await this.getReviewById(id);
    review.reject(adminId, notes);
    return review;
  }
}
