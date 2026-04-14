import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { PlaceOrderHandler } from './command/handler/place-order.handler';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { modelProviders } from '@infrastructure/models';
import { OrderService } from '@application/services/order.service';
import { OrderRepository } from '@infrastructure/repository/order.repository';
import { ProductRepository } from '@infrastructure/repository/product.repository';

const CommandHandlers = [PlaceOrderHandler];

@Module({
  imports: [CqrsModule, DatabaseModule],
  providers: [
    OrderService,
    {
      provide: 'IOrderRepository',
      useClass: OrderRepository,
    },
    {
      provide: 'IProductRepository',
      useClass: ProductRepository,
    },
    ...modelProviders,
    ...CommandHandlers,
  ],
  exports: [
    OrderService,
    'IOrderRepository',
    ...CommandHandlers,
  ],
})
export class OrderModule {}