import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { PRODUCT_MODEL_PROVIDER } from '@constants';
import { Product as ProductDocument } from '@infrastructure/models/product.model';
import { IProductRepository } from '@domain/interfaces/repositories/product-repository.interface';
import { Product } from '@domain/entities/Product';

@Injectable()
export class ProductRepository implements IProductRepository {
  constructor(
    @Inject(PRODUCT_MODEL_PROVIDER)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async create(product: Product): Promise<Product> {
    const createdProduct = new this.productModel(product);
    await createdProduct.save();
    return this.mapToEntity(createdProduct);
  }

  async findAll(): Promise<Product[]> {
    const products = await this.productModel.find({ deletedAt: null }).exec();
    return products.map(product => this.mapToEntity(product));
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.productModel.findOne({ id, deletedAt: null }).exec();
    if (!product) return null;
    return this.mapToEntity(product);
  }

  async update(id: string, updates: Partial<Product>): Promise<Product> {
    const product = await this.productModel.findOneAndUpdate(
      { id, deletedAt: null },
      updates,
      { new: true }
    ).exec();
    if (!product) throw new NotFoundException('Product not found');
    return this.mapToEntity(product);
  }

  async delete(id: string): Promise<void> {
    await this.productModel.findOneAndUpdate(
      { id },
      { deletedAt: new Date() }
    ).exec();
  }

  private mapToEntity(doc: ProductDocument): Product {
    return {
      id: doc.id,
      name: doc.name,
      description: doc.description,
      price: doc.price,
      category: doc.category,
      calories: doc.calories,
      tags: doc.tags,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      deletedAt: doc.deletedAt,
    };
  }
}
