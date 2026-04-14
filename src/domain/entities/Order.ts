export class OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export class Order {
  readonly id: string;
  authId: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Cooking' | 'Delivering' | 'Done' | 'Cancelled';
  deliveryAddress: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
