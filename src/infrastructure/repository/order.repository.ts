import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { ORDER_MODEL_PROVIDER } from '@constants';
import { Order as OrderDocument } from '@infrastructure/models/order.model';
import { IOrderRepository } from '@domain/interfaces/repositories/order-repository.interface';
import { Order } from '@domain/entities/Order';

@Injectable()
export class OrderRepository implements IOrderRepository {
  constructor(
    @Inject(ORDER_MODEL_PROVIDER)
    private readonly orderModel: Model<OrderDocument>,
  ) {}

  async create(order: Order): Promise<Order> {
    const createdOrder = new this.orderModel(order);
    await createdOrder.save();
    return this.mapToEntity(createdOrder);
  }

  async findById(id: string): Promise<Order | null> {
    const order = await this.orderModel.findOne({ id, deletedAt: null }).exec();
    if (!order) return null;
    return this.mapToEntity(order);
  }

  async findByAuthId(authId: string): Promise<Order[]> {
    const orders = await this.orderModel.find({ authId, deletedAt: null }).exec();
    return orders.map(order => this.mapToEntity(order));
  }

  async updateStatus(id: string, status: string): Promise<Order> {
    const order = await this.orderModel.findOneAndUpdate(
      { id, deletedAt: null },
      { status },
      { new: true }
    ).exec();
    if (!order) throw new NotFoundException('Order not found');
    return this.mapToEntity(order);
  }

  private mapToEntity(doc: OrderDocument): Order {
    return {
      id: doc.id,
      authId: doc.authId,
      items: doc.items.map(item => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount: doc.totalAmount,
      status: doc.status as any,
      deliveryAddress: doc.deliveryAddress,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      deletedAt: doc.deletedAt,
    };
  }
}
