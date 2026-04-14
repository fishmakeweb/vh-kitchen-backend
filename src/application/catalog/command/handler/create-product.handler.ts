import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateProductCommand } from '../create-product.command';
import { IProductRepository } from '@domain/interfaces/repositories/product-repository.interface';
import { LoggerService } from '@application/services/logger.service';
import { Product } from '@domain/entities/Product';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(CreateProductCommand)
export class CreateProductHandler implements ICommandHandler<CreateProductCommand> {
  constructor(
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    private readonly logger: LoggerService,
  ) {}

  async execute(command: CreateProductCommand): Promise<Product> {
    const { name, price, category, description, image, calories, ingredients, tags } = command;
    const context = { module: 'CreateProductHandler', method: 'execute' };

    this.logger.logger(`Creating new product: ${command.name}`, context);

    const product: Product = {
      id: uuidv4(),
      name,
      price,
      category,
      description: description || '',
      image: image || '',
      calories: calories || 0,
      ingredients: ingredients || [],
      tags: tags || [],
    };

    const createdProduct = await this.productRepository.create(product);
    
    this.logger.logger(`Product created successfully with id ${product.id}`, context);
    
    return createdProduct;
  }
}
