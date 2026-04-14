import { Injectable, Inject, Logger } from '@nestjs/common';
import { Model } from 'mongoose';
import { EVENT_TOKEN_MODEL_PROVIDER } from '@constants';
import { EventTokenDocument } from '@infrastructure/models/event-token.model';

@Injectable()
export class EventTokenRepository {
  private readonly logger = new Logger(EventTokenRepository.name);

  constructor(
    @Inject(EVENT_TOKEN_MODEL_PROVIDER)
    private readonly eventTokenModel: Model<EventTokenDocument>,
  ) {}

  async createToken(token: string, eventName: string, payloadHash: string): Promise<EventTokenDocument> {
    try {
      const createdToken = new this.eventTokenModel({
        token,
        eventName,
        payloadHash,
        status: 'PENDING',
      });
      return await createdToken.save();
    } catch (error) {
      if (error && (error as any).code === 11000) {
        throw new Error('Event token already exists');
      }
      throw error;
    }
  }

  async markProcessed(token: string): Promise<void> {
    await this.eventTokenModel.findOneAndUpdate({ token }, { status: 'PROCESSED', processedAt: new Date() });
  }

  async isTokenProcessed(token: string): Promise<boolean> {
    const doc = await this.eventTokenModel.findOne({ token }).exec();
    return doc?.status === 'PROCESSED';
  }
}
