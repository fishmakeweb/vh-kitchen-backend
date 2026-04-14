import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { OrderCreatedEvent } from '@application/order/events/order-created.event';
import { AnalyticsService } from '../analytics.service';

@EventsHandler(OrderCreatedEvent)
export class OrderCreatedAnalyticsHandler implements IEventHandler<OrderCreatedEvent> {
  private readonly logger = new Logger(OrderCreatedAnalyticsHandler.name);

  constructor(private readonly analyticsService: AnalyticsService) {}

  async handle(event: OrderCreatedEvent) {
    this.logger.log(`Analytics tracking new order: ${event.orderId} with total ${event.totalAmount}`);
    await this.analyticsService.recordSale(event.totalAmount);
  }
}
