import { OrderItemDto } from '@api/dto/order/place-order.dto';

export class PlaceOrderCommand {
  constructor(
    public readonly authId: string,
    public readonly items: OrderItemDto[],
    public readonly deliveryAddress: string,
  ) {}
}
