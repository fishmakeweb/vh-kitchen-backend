import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsObject } from 'class-validator';

export class SubmitReviewDto {
  @ApiProperty({ example: 'MENU_PARSED' })
  @IsString()
  @IsNotEmpty()
  entityType: string;

  @ApiProperty({ example: 'product-uuid-123' })
  @IsString()
  @IsNotEmpty()
  entityId: string;

  @ApiProperty({ example: { parsedName: 'Burger', confidence: 0.8 } })
  @IsObject()
  @IsNotEmpty()
  content: any;
}

export class DecideReviewDto {
  @ApiProperty({ example: 'Looks good' })
  @IsString()
  notes?: string;
}
