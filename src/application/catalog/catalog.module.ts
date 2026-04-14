import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateProductHandler } from './command/handler/create-product.handler';
import { GetProductsHandler } from './query/handler/get-products.handler';
import { DatabaseModule } from '@infrastructure/database/database.module';
import { modelProviders } from '@infrastructure/models';
import { CatalogService } from '@application/services/catalog.service';
import { ProductRepository } from '@infrastructure/repository/product.repository';

const CommandHandlers = [CreateProductHandler];
const QueryHandlers = [GetProductsHandler];

@Module({
  imports: [CqrsModule, DatabaseModule],
  providers: [
    CatalogService,
    {
      provide: 'IProductRepository',
      useClass: ProductRepository,
    },
    ...modelProviders,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [
    CatalogService,
    'IProductRepository',
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class CatalogModule {}
