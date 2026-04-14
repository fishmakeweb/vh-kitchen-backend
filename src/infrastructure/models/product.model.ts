import * as mongoose from 'mongoose';
import { faker } from '@faker-js/faker';

export const ProductSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  calories: { type: Number, default: 0 },
  tags: { type: [String], default: [] },
  image: { type: String, default: '' },
  ingredients: { type: [String], default: [] },
  deletedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

export interface Product extends mongoose.Document {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly price: number;
  readonly category: string;
  readonly calories: number;
  readonly tags: string[];
  readonly image: string;
  readonly ingredients: string[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt?: Date | null;
}

export class ProductModel {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  calories: number;
  tags: string[];
  image?: string;
  ingredients?: string[];
  deletedAt?: Date | null;

  constructor(product: Partial<ProductModel>) {
    this.id = product.id || faker.string.uuid();
    this.name = product.name;
    this.description = product.description || '';
    this.price = product.price;
    this.category = product.category;
    this.calories = product.calories || 0;
    this.tags = product.tags || [];
    this.image = product.image || '';
    this.ingredients = product.ingredients || [];
    this.deletedAt = null;
  }
}
