import * as mongoose from 'mongoose';
import { faker } from '@faker-js/faker';

export const OrderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
});

export const OrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  authId: { type: String, required: true },
  items: [OrderItemSchema],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Cooking', 'Delivering', 'Done', 'Cancelled'], 
    default: 'Pending' 
  },
  deliveryAddress: { type: String, required: true },
  deletedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order extends mongoose.Document {
  readonly id: string;
  readonly authId: string;
  readonly items: OrderItem[];
  readonly totalAmount: number;
  readonly status: 'Pending' | 'Cooking' | 'Delivering' | 'Done' | 'Cancelled';
  readonly deliveryAddress: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt?: Date | null;
}

export class OrderModel {
  id?: string;
  authId: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Cooking' | 'Delivering' | 'Done' | 'Cancelled';
  deliveryAddress: string;
  deletedAt?: Date | null;

  constructor(order: Partial<OrderModel>) {
    this.id = faker.string.uuid();
    this.authId = order.authId || '';
    this.items = order.items || [];
    this.totalAmount = order.totalAmount || 0;
    this.status = order.status || 'Pending';
    this.deliveryAddress = order.deliveryAddress || '';
    this.deletedAt = null;
  }
}