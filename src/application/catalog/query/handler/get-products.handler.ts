import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetProductsQuery } from '../get-products.query';
import { Inject } from '@nestjs/common';
import { IProductRepository } from '@domain/interfaces/repositories/product-repository.interface';
import { LoggerService } from '@application/services/logger.service';
import { Product } from '@domain/entities/Product';

@QueryHandler(GetProductsQuery)
export class GetProductsHandler implements IQueryHandler<GetProductsQuery> {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    private readonly logger: LoggerService,
  ) {}

  async execute(query: GetProductsQuery): Promise<Product[]> {
    this.logger.logger('Fetching products based on query', { module: 'GetProductsHandler', method: 'execute' });
    
    // For now, load all and filter in memory to keep the interface simple.
    // In a real system, you push these parameters into a repository.find(query) method.
    let products = await this.productRepository.findAll();
    
    if (query.category && query.category !== 'all') {
      products = products.filter(p => p.category === query.category);
    }
    
    if (query.minPrice !== undefined) {
      products = products.filter(p => p.price >= query.minPrice!);
    }

    if (query.maxPrice !== undefined) {
      products = products.filter(p => p.price <= query.maxPrice!);
    }

    if (query.tags && query.tags.length > 0) {
      products = products.filter(p => p.tags && p.tags.some(tag => query.tags!.includes(tag)));
    }

    // Pagination
    const page = query.page || 1;
    const limit = query.limit || 10;
    const startIndex = (page - 1) * limit;

    return products.slice(startIndex, startIndex + limit);
  }
}
