import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, IsOptional, IsArray, ValidateNested, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class AddressDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  @IsNotEmpty()
  label!: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  details!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  @IsNotEmpty()
  isDefault!: boolean;
}

export class CreateProfileDto  {
  @ApiProperty({
    description: 'The unique identifier of the auth',
    example: '123e4567-e89b-12d3-a456-426614174000'
  })
  @IsString()
  @IsNotEmpty()
  authId!: string;

  @ApiProperty({
    description: 'The name of the user',
    example: 'John Doe'
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'The lastname of the user',
    example: 'Smith'
  })
  @IsString()
  @IsNotEmpty()
  lastname!: string;

  @ApiProperty({
    description: 'The age of the user',
    example: 25
  })
  @IsNumber()
  @IsNotEmpty()
  age!: number;

  @ApiPropertyOptional({
    description: 'User food preferences',
    example: ['vegetarian', 'low-carb']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferences?: string[];

  @ApiPropertyOptional({
    description: 'User delivery addresses',
    type: [AddressDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddressDto)
  addresses?: AddressDto[];
}
