import { IsEmail, IsNotEmpty, IsString, MinLength, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AddressDto } from '../create-profile.dto';

export class RegisterAuthDto {
  @ApiProperty({ description: "User's first name", example: 'John' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: "User's last name", example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastname: string;

  @ApiProperty({ description: "User's age", example: 30 })
  @IsNumber()
  @IsNotEmpty()
  age: number;

  @ApiPropertyOptional({ description: 'User food preferences', example: ['vegetarian', 'low-carb'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferences?: string[];

  @ApiPropertyOptional({ description: 'User delivery addresses', type: [AddressDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddressDto)
  addresses?: AddressDto[];
  
  @ApiProperty({ description: "User's email address", example: 'john.doe@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ description: 'The password for the user', minLength: 8, example: 'mySecurePassword123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
} 