import { Controller, Post, Body, Get, Query, UseGuards, UseInterceptors, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CatalogService } from '@application/services/catalog.service';
import { CreateProductDto } from '@api/dto/catalog/create-product.dto';
import { Product } from '@domain/entities/Product';
import { Roles } from '@application/auth/decorators/roles.decorator';
import { Role } from '@domain/entities/enums/role.enum';
import { RolesGuard } from '@application/auth/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import { LoggingInterceptor } from '@application/interceptors/logging.interceptor';
import { ResponseService } from '@application/services/response.service';
import { SuccessResponseDto } from '@api/dto/common/api-response.dto';
import Redis from 'ioredis';

@ApiTags('catalog')
@Controller({ path: 'catalog', version: '1' })
@UseInterceptors(LoggingInterceptor)
export class CatalogController {
  constructor(
    private readonly catalogService: CatalogService,
    private readonly responseService: ResponseService,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
  ) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Create a new product (Admin)' })
  @ApiResponse({ status: 201, description: 'Product created', type: Product })
  async createProduct(@Body() dto: CreateProductDto): Promise<SuccessResponseDto<Product>> {
    const product = await this.catalogService.createProduct(dto);
    // Invalidate Cache since menu changed
    await this.redisClient.keys('products:cache:*').then(async (keys) => {
      if (keys.length > 0) {
        await this.redisClient.del(...keys);
      }
    });

    return this.responseService.created(product, 'Product created successfully');
  }

  @Get()
  @ApiOperation({ summary: 'Get products' })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'tags', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Returns products', type: [Product] })
  async getProducts(
    @Query('category') category?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('tags') tags?: string,
  ): Promise<SuccessResponseDto<Product[]>> {
    // Generate cache key
    const cacheKey = `products:cache:${category || 'all'}:${minPrice || '0'}:${maxPrice || 'inf'}:${page || '1'}:${limit || '10'}:${tags || 'none'}`;
    
    // Check Cache
    const cached = await this.redisClient.get(cacheKey);
    if (cached) {
      return this.responseService.retrieved(JSON.parse(cached), 'Products retrieved successfully (Cached)');
    }

    const min = minPrice ? parseFloat(minPrice) : undefined;
    const max = maxPrice ? parseFloat(maxPrice) : undefined;
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 10;
    const tagsArr = tags ? tags.split(',') : undefined;

    const products = await this.catalogService.getProducts(category, min, max, pageNum, limitNum, tagsArr);

    // Save to Cache for 60 seconds
    await this.redisClient.set(cacheKey, JSON.stringify(products), 'EX', 60);

    return this.responseService.retrieved(products, 'Products retrieved successfully');
  }
}
