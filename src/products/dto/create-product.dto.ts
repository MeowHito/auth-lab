// src/products/dto/create-product.dto.ts 
import { IsNotEmpty, IsString, IsNumber, Min, IsOptional, Max, IsArray } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class CreateProductDto {
    @IsOptional()
    @IsString()
    id?: string;

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    @Max(1000000)
    @Type(() => Number)
    price: number;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    @Transform(({ value }) => {
        if (typeof value === 'string') {
            return value.split(',').map(s => s.trim()).filter(s => s);
        }
        return value;
    })
    colors?: string[];

    @IsOptional()
    @IsString()
    imageUrl?: string;
} 