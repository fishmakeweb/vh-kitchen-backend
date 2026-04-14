import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { OrderCreatedAnalyticsHandler } from './events/order-created.handler';
import { EventTokenizationService } from './event-tokenization.service';
import { CqrsModule } from '@nestjs/cqrs';
import { EventTokenRepository } from '@infrastructure/repository/event-token.repository';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { modelProviders } from '@infrastructure/models';

const EventHandlers = [OrderCreatedAnalyticsHandler];

@Module({
  imports: [CqrsModule, DatabaseModule],
  providers: [AnalyticsService, EventTokenizationService, EventTokenRepository, ...modelProviders, ...EventHandlers],
  exports: [AnalyticsService, EventTokenizationService],
})
export class AnalyticsModule {}
