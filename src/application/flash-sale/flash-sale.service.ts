import { Injectable, Inject, Logger, HttpException, HttpStatus } from '@nestjs/common';
import Redis from 'ioredis';
import { CommandBus } from '@nestjs/cqrs';
import { PlaceOrderCommand } from '../order/command/place-order.command';

@Injectable()
export class FlashSaleService {
  private readonly logger = new Logger(FlashSaleService.name);

  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    private readonly commandBus: CommandBus,
  ) {}

  // Initialize stock for a product
  async setupFlashSale(productId: string, stock: number): Promise<void> {
    await this.redisClient.set(`flash_sale:product:${productId}:stock`, stock);
    this.logger.log(`Flash sale configured for Product ${productId} with stock ${stock}`);
  }

  // Attempt to buy via flash sale using Redis Lua script for atomic decrement
  async buyFlashSaleProduct(userId: string, productId: string, quantity: number, address: string): Promise<any> {
    const stockKey = `flash_sale:product:${productId}:stock`;
    
    // Lua script to atomically check stock and decrement if available
    const decrementScript = `
      local current_stock = tonumber(redis.call('get', KEYS[1]) or '0')
      local requested = tonumber(ARGV[1])
      if current_stock >= requested then
        redis.call('decrby', KEYS[1], requested)
        return current_stock - requested
      else
        return -1
      end
    `;

    const result = await this.redisClient.eval(decrementScript, 1, stockKey, quantity);

    if (result === -1) {
      this.logger.warn(`User ${userId} failed to buy ${productId}. Out of stock!`);
      throw new HttpException('Flash sale product out of stock!', HttpStatus.BAD_REQUEST);
    }

    this.logger.log(`User ${userId} secured ${quantity} of ${productId}. Stock remaining: ${result}`);

    // If successful, we place the order
    try {
      const command = new PlaceOrderCommand(userId, [{ productId, quantity }], address);
      const order = await this.commandBus.execute(command);
      return { message: 'Flash sale item secured successfully', order };
    } catch (err) {
      // In a real system, we'd need to rollback the redis stock on error, but keeping it simple for POC
      this.logger.error(`Error processing flash sale order: ${err}`);
      throw new HttpException('Error creating flash sale order.', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
