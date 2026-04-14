import { Controller, Post, Body, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OrderService } from '@application/services/order.service';
import { PlaceOrderDto } from '@api/dto/order/place-order.dto';
import { Order } from '@domain/entities/Order';
import { CurrentUserId } from '@application/decorators/current-user.decorator';
import { AuthGuard } from '@nestjs/passport';
import { LoggingInterceptor } from '@application/interceptors/logging.interceptor';
import { ResponseService } from '@application/services/response.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';

@ApiTags('order')
@Controller({ path: 'order', version: '1' })
@UseInterceptors(LoggingInterceptor)
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly responseService: ResponseService,
  ) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post()
  @ApiOperation({ summary: 'Place a new order' })
  @ApiResponse({ status: 201, description: 'Order placed successfully', type: Order })
  async placeOrder(
    @Body() dto: PlaceOrderDto,
    @CurrentUserId() requestingUserId: string,
  ): Promise<SuccessResponseDto<Order>> {
    const order = await this.orderService.placeOrder(requestingUserId, dto);
    return this.responseService.created(order, 'Order placed successfully');
  }
}
