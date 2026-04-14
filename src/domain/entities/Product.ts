export class Product {
  readonly id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  calories: number;
  tags: string[];
  image?: string;
  ingredients?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}
