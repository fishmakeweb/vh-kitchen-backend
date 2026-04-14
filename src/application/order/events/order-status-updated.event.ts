import { IEvent } from '@nestjs/cqrs';

export class OrderStatusUpdatedEvent implements IEvent {
  constructor(
    public readonly orderId: string,
    public readonly newStatus: string,
  ) {}
}
