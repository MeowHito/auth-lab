// src/products/entities/product.entity.ts 
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
export type ProductDocument = HydratedDocument<Product>;
@Schema({ timestamps: true, _id: false })
export class Product {
    @Prop({ type: String })
    _id: string;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true, min: 0, type: Number, default: 0 })
    price: number;

    @Prop()
    description: string;

    @Prop({ type: [String], default: [] })
    colors: string[];

    @Prop({ type: String })
    imageUrl: string;
}
export const ProductSchema = SchemaFactory.createForClass(Product);



