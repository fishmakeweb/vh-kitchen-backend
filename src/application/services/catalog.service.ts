import { Inject, Injectable } from '@nestjs/common';
import { CreateProductDto } from '@api/dto/catalog/create-product.dto';
import { Product } from '@domain/entities/Product';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '@application/catalog/command/create-product.command';
import { GetProductsQuery } from '@application/catalog/query/get-products.query';

@Injectable()
export class CatalogService {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  async createProduct(dto: CreateProductDto): Promise<Product> {
    return this.commandBus.execute(
      new CreateProductCommand(
        dto.name,
        dto.price,
        dto.category,
        dto.description,
        dto.image,
        dto.calories,
        dto.ingredients,
        dto.tags,
      ),
    );
  }

  // Support Pagination and filter update
  async getProducts(category?: string, minPrice?: number, maxPrice?: number, page?: number, limit?: number, tags?: string[]): Promise<Product[]> {
    return this.queryBus.execute(
      new GetProductsQuery(category, minPrice, maxPrice, page, limit, tags),
    );
  }
}
