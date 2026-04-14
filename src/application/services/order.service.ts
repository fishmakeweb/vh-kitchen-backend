import { Inject, Injectable } from '@nestjs/common';
import { PlaceOrderDto } from '@api/dto/order/place-order.dto';
import { Order } from '@domain/entities/Order';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PlaceOrderCommand } from '@application/order/command/place-order.command';

@Injectable()
export class OrderService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  async placeOrder(authId: string, dto: PlaceOrderDto): Promise<Order> {
    return this.commandBus.execute(
      new PlaceOrderCommand(authId, dto.items, dto.deliveryAddress),
    );
  }
}
