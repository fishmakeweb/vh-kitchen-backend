import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { FlashSaleService } from '@application/flash-sale/flash-sale.service';
import { AuthGuard } from '@nestjs/passport';
import { AuthenticatedRequest } from '@application/interfaces/authenticated-request.interface';

@Controller('flash-sale')
export class FlashSaleController {
  constructor(private readonly flashSaleService: FlashSaleService) {}

  @Post('setup')
  @UseGuards(AuthGuard('jwt')) 
  @HttpCode(HttpStatus.OK)
  async setup(@Body('productId') productId: string, @Body('stock') stock: number) {
    if (!productId || typeof stock !== 'number') {
      return { error: 'Invalid payload' };
    }
    await this.flashSaleService.setupFlashSale(productId, stock);
    return { message: 'Stock configured successfully' };
  }

  @Post('buy')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async buy(
    @Req() req: AuthenticatedRequest,
    @Body('productId') productId: string,
    @Body('quantity') quantity: number,
    @Body('address') address: string,
  ) {
    if (!productId || typeof quantity !== 'number' || !address) {
      return { error: 'Invalid payload. Expects productId, quantity, and address.' };
    }
    
    // Acquire flash sale product atomically via ioredis
    const result = await this.flashSaleService.buyFlashSaleProduct(
      (req.user as any).sub,
      productId,
      quantity,
      address,
    );
    
    return result;
  }
}
