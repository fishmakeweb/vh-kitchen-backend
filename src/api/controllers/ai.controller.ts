import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { AiService } from '@application/ai/services/ai.service';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateProductCommand } from '@application/catalog/command/create-product.command';
import { GetProductsQuery } from '@application/catalog/query/get-products.query';
import { PlaceOrderCommand } from '@application/order/command/place-order.command';
import { AuthGuard } from '@nestjs/passport';
import { AuthenticatedRequest } from '@application/interfaces/authenticated-request.interface';
import { ReviewService } from '@application/review/review.service';
import { SubmitReviewDto } from '@api/dto/review/review.dto';
import { RolesGuard } from '@application/auth/guards/roles.guard';
import { Roles } from '@application/auth/decorators/roles.decorator';
import { Role } from '@domain/entities/enums/role.enum';

@Controller('ai')
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly reviewService: ReviewService,
  ) {}

  @Post('admin/parse-menu')
  @UseGuards(AuthGuard('jwt'), RolesGuard) 
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async parseMenu(@Body('menuText') menuText: string) {
    if (!menuText) {
      return { error: 'menuText is required' };
    }
    
    const parsedItems = await this.aiService.processMenuText(menuText);
    
    // Convert parsed items to Actual Menu Items via the CommandBus
    const results = [];
    for (const item of parsedItems) {
      const command = new CreateProductCommand(
        item.name,
        parseFloat(item.price) || 0,
        item.categories && item.categories.length > 0 ? item.categories[0] : 'Uncategorized',
        item.description,
        '', // image
        item.calories || 0,
        item.ingredients || [],
        item.categories || [],
      );
      try {
        const result = await this.commandBus.execute(command);
        results.push(result);
      } catch (e: any) {
        results.push({ error: e.message, item });
      }
    }
    
    return {
      message: 'Menu processed successfully via AI',
      createdProducts: results,
    };
  }

  @Post('admin/parse-menu-image')
  @UseGuards(AuthGuard('jwt'), RolesGuard) 
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  async parseMenuImage(@Body('imageUrl') imageUrlParam: any, @Req() req: AuthenticatedRequest) {
    if (!imageUrlParam) {
      return { error: 'imageUrl is required' };
    }
    
    // Extract actual string if client sent an object like {"url": "..."}
    const imageUrl = typeof imageUrlParam === 'string' 
      ? imageUrlParam 
      : (imageUrlParam.url || imageUrlParam.Location || String(imageUrlParam));
    
    // Parse menu from OCR Vision
    const parsedItems = await this.aiService.processMenuImage(imageUrl);
    
    const results = [];
    for (const item of parsedItems) {
      // Stage items to Admin Review instead of direct insertion
      const dto: SubmitReviewDto = {
        entityType: 'PRODUCT_OCR',
        entityId: item.name || 'unknown-item', // Using name as a temporary entityId since it's not created yet
        content: item,
      };

      try {
        const review = await this.reviewService.submitReview(dto, req.user.id);
        results.push(review);
      } catch (e: any) {
        results.push({ error: e.message, item });
      }
    }
    
    return {
      message: 'Menu image processed successfully. Items have been queued for review.',
      stagedItems: results,
    };
  }

  @Post('chat')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async chatAssistant(@Body('userInput') userInput: string, @Req() req: AuthenticatedRequest) {
    // Phase 1 cache update or simply use the handler
    const products = await this.queryBus.execute(new GetProductsQuery());
    const reply = await this.aiService.chatAssistant((req.user as any).sub, userInput, products);
    
    // Simulate natural language ordering feature directly from chat
    if (userInput.toLowerCase() === 'buy burger') {
      const item = products.find((p: any) => p.name.toLowerCase().includes('burger'));
      if (item) {
        await this.commandBus.execute(
          new PlaceOrderCommand((req.user as any).sub, [{ productId: item.id, quantity: 1 }], 'AI Designated Drop-off Point')
        );
        return { reply: "I have placed the order for your burger! It is now pending." };
      }
    }
    
    return { reply };
  }
}
