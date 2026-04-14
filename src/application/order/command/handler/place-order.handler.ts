import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, BadRequestException } from '@nestjs/common';
import { PlaceOrderCommand } from '../place-order.command';
import { IOrderRepository } from '@domain/interfaces/repositories/order-repository.interface';
import { IProductRepository } from '@domain/interfaces/repositories/product-repository.interface';
import { LoggerService } from '@application/services/logger.service';
import { Order, OrderItem } from '@domain/entities/Order';
import { OrderCreatedEvent } from '../../events/order-created.event';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(PlaceOrderCommand)
export class PlaceOrderHandler implements ICommandHandler<PlaceOrderCommand> {
  constructor(
    @Inject('IOrderRepository')
    private readonly orderRepository: IOrderRepository,
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    private readonly eventBus: EventBus,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: PlaceOrderCommand): Promise<Order> {
    const { authId, items, deliveryAddress } = command;
    const context = { module: 'PlaceOrderHandler', method: 'execute' };

    this.logger.logger(`Placing order for user ${authId}`, context);

    let totalAmount = 0;
    const orderItems: OrderItem[] = [];

    // Validate items and calculate total
    for (const itemDto of items) {
      const product = await this.productRepository.findById(itemDto.productId);
      if (!product) {
        throw new BadRequestException(`Product with id ${itemDto.productId} not found`);
      }
      totalAmount += product.price * itemDto.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: itemDto.quantity,
      });
    }

    const order: Order = {
      id: uuidv4(),
      authId,
      items: orderItems,
      totalAmount,
      status: 'Pending',
      deliveryAddress,
    };

    const createdOrder = await this.orderRepository.create(order);
    
    this.eventBus.publish(new OrderCreatedEvent(createdOrder.id, authId, totalAmount));
    
    this.logger.logger(`Order ${createdOrder.id} placed successfully by ${authId}`, context);
    
    return createdOrder;
  }
}
