import { Injectable, Inject, Logger } from '@nestjs/common';
import { AuthService } from '@application/services/auth.service';
import { CatalogService } from '@application/services/catalog.service';
import { OrderService } from '@application/services/order.service';
import { ReviewService } from '@application/review/review.service';
import { AUTH_MODEL_PROVIDER, PROFILE_MODEL_PROVIDER, PRODUCT_MODEL_PROVIDER, ORDER_MODEL_PROVIDER, EVENT_TOKEN_MODEL_PROVIDER } from '@constants';
import { Model, Document } from 'mongoose';
import Redis from 'ioredis';
import { Role } from '@domain/entities/enums/role.enum';
import { EventTokenDocument } from '@infrastructure/models/event-token.model';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly authService: AuthService,
    private readonly catalogService: CatalogService,
    private readonly orderService: OrderService,
    private readonly reviewService: ReviewService,
    @Inject(AUTH_MODEL_PROVIDER) private readonly authModel: Model<Document>,
    @Inject(PROFILE_MODEL_PROVIDER) private readonly profileModel: Model<Document>,
    @Inject(PRODUCT_MODEL_PROVIDER) private readonly productModel: Model<Document>,
    @Inject(ORDER_MODEL_PROVIDER) private readonly orderModel: Model<Document>,
    @Inject(EVENT_TOKEN_MODEL_PROVIDER) private readonly eventTokenModel: Model<EventTokenDocument>,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) {}

  async seedData(): Promise<{ message: string, timestamp: Date }> {
    this.logger.log('Starting seed process...');

    // 1. Clean Database (Optional / For POC safety)
    await this.cleanDatabase();

    // 2. Users & Profiles
    const adminId = await this.seedAdmin();
    const customerId = await this.seedCustomer();

    // 3. Catalog (Products)
    const seededProducts = await this.seedCatalog();

    // 4. Admin Reviews
    await this.seedReviews(adminId);

    // 5. Orders (Generates Analytics & Events secretly)
    await this.seedOrders(customerId, seededProducts);

    // 6. Flash Sale (Redis Setup)
    await this.seedFlashSale(seededProducts[0]);

    this.logger.log('Seeding completed successfully!');
    return { message: 'Database seeded successfully', timestamp: new Date() };
  }

  private async cleanDatabase() {
    this.logger.log('Cleaning up existing data...');
    await this.authModel.deleteMany({});
    await this.profileModel.deleteMany({});
    await this.productModel.deleteMany({});
    await this.orderModel.deleteMany({});
    await this.eventTokenModel.deleteMany({});
    
    // Clear Redis keys related to products/flash-sales
    const keys = await this.redisClient.keys('products:cache:*');
    if (keys.length > 0) await this.redisClient.del(...keys);
    
    const fsKeys = await this.redisClient.keys('flash-sale:stock:*');
    if (fsKeys.length > 0) await this.redisClient.del(...fsKeys);
  }

  private async seedAdmin() {
    this.logger.log('Seeding Admin account...');
    const result = await this.authService.register({
      email: 'admin@fastfood.com',
      password: 'Admin@123password!',
      name: 'System',
      lastname: 'Admin',
      age: 35,
    });
    
    // Force role up to ADMIN
    await this.authModel.updateOne(
      { id: result.authId }, 
      { $set: { role: [Role.ADMIN] } }
    ).exec();
    return result.authId;
  }

  private async seedCustomer() {
    this.logger.log('Seeding Customer account...');
    const result = await this.authService.register({
      email: 'user@fastfood.com',
      password: 'User@123password!',
      name: 'Demo',
      lastname: 'Customer',
      age: 25,
      addresses: [{ label: 'Home', details: '123 Fake Street', isDefault: true }]
    });
    return result.authId;
  }

  private async seedCatalog() {
    this.logger.log('Seeding Catalog...');
    const mockProducts = [
      { name: 'Classic Cheeseburger', price: 5.99, category: 'Burger', description: 'Real cheese and beef', calories: 450, tags: ['popular', 'beef'], ingredients: ['Bun', 'Beef', 'Cheese'] },
      { name: 'Spicy Chicken Sandwich', price: 6.49, category: 'Burger', description: 'Crispy and spicy', calories: 500, tags: ['spicy', 'chicken'], ingredients: ['Bun', 'Chicken', 'Spicy Sauce'] },
      { name: 'Large Fries', price: 2.99, category: 'Sides', description: 'Golden crispy fries', calories: 350, tags: ['popular', 'vegan'], ingredients: ['Potatoes', 'Salt'] },
      { name: 'Oreo McFlurry', price: 3.99, category: 'Dessert', description: 'Vanilla ice cream with oreo', calories: 550, tags: ['dessert', 'sweet'], ingredients: ['Ice Cream', 'Oreo'] },
      { name: 'Vegan Burger', price: 7.99, category: 'Burger', description: 'Plant-based goodness', calories: 400, tags: ['vegan', 'healthy'], ingredients: ['Vegan Bun', 'Plant Patty', 'Lettuce'] },
    ];

    const products = [];
    for (const p of mockProducts) {
      products.push(await this.catalogService.createProduct(p));
    }
    return products;
  }

  private async seedReviews(adminId: string) {
    this.logger.log('Seeding Pending Reviews...');
    const pendingItems = [
      { parsedName: 'Mega Double Decker Burger', price: 8.99, confidence: 0.85 },
      { parsedName: 'Onion Rings', price: 2.49, confidence: 0.95 },
    ];

    for (const item of pendingItems) {
      await this.reviewService.submitReview({
        entityType: 'MENU_PARSED',
        entityId: `mock-entity-${Math.random().toString(36).substr(2, 9)}`,
        content: item,
      }, adminId);
    }
  }

  private async seedOrders(customerId: string, products: any[]) {
    this.logger.log('Seeding Orders...');
    // Seed an order with first two products
    await this.orderService.placeOrder(customerId, {
      items: [
        { productId: products[0].id, quantity: 2 },
        { productId: products[2].id, quantity: 1 },
      ],
      deliveryAddress: '123 Fake Street',
    });

    // Seed a second order
    await this.orderService.placeOrder(customerId, {
      items: [
        { productId: products[1].id, quantity: 1 }
      ],
      deliveryAddress: '123 Fake Street',
    });
  }

  private async seedFlashSale(productToFlashSale: any) {
    this.logger.log(`Seeding Flash Sale for product: ${productToFlashSale.name}`);
    const key = `flash-sale:stock:${productToFlashSale.id}`;
    await this.redisClient.set(key, 50); // Set 50 qty for Flash sale
    this.logger.log(`Flash sale initialized: ${key} = 50`);
  }
}
