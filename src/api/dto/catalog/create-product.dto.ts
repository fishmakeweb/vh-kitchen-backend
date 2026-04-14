import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsOptional, IsArray, IsUrl } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ description: 'The name of the product', example: 'Big Mac' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Product description', example: 'Delicious burger' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Price in USD', example: 5.99 })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({ description: 'Category of the product', example: 'Burger' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ description: 'Product Image URL', example: 'https://example.com/burger.png' })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiPropertyOptional({ description: 'Calorie count', example: 550 })
  @IsOptional()
  @IsNumber()
  calories?: number;

  @ApiPropertyOptional({ description: 'Ingredients', example: ['Beef', 'Cheese', 'Lettuce'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ingredients?: string[];

  @ApiPropertyOptional({ description: 'Product tags', example: ['Beef', 'Burger'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}
