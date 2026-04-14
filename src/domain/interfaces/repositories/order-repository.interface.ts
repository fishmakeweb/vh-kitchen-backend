import { Order } from '@domain/entities/Order';

export interface IOrderRepository {
  create(order: Order): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  findByAuthId(authId: string): Promise<Order[]>;
  updateStatus(id: string, status: string): Promise<Order>;
}
