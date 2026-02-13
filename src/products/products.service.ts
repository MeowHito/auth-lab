import { Injectable, NotFoundException, InternalServerErrorException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductDto } from './dto/search-product.dto';
import { Product } from './entities/product.entity';
import { safeUnlinkByRelativePath } from '../common/utils/file.utils';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
  ) { }

  // Helper method to convert disk path to public image path
  private toPublicImagePath(filePath: string): string {
    const normalized = filePath.replace(/\\/g, '/');
    return normalized
      .replace(/^\.?\/?uploads\//, '')
      .replace(/^uploads\//, '');
  }

  // --- สร้างสินค้า (Create) ---
  async create(dto: CreateProductDto, file?: Express.Multer.File) {
    const diskPath = file?.path?.replace(/\\/g, '/'); // เช่น uploads/products/uuid.jpg
    const imageUrl = diskPath ? this.toPublicImagePath(diskPath) : undefined; // products/uuid.jpg
    const productId = dto.id || randomUUID();

    try {
      return await this.productModel.create({
        _id: productId,
        ...dto,
        ...(imageUrl ? { imageUrl } : {}),
      });
    } catch (err: any) {
      if (diskPath) await safeUnlinkByRelativePath(diskPath); // ลบ "disk path" เท่านั้น

      // ตรวจสอบ MongoDB duplicate key error (code 11000)
      if (err.code === 11000) {
        throw new ConflictException(`ID "${productId}" มีอยู่แล้วในระบบ กรุณาใช้ ID อื่น`);
      }

      throw new InternalServerErrorException('ไม่สามารถสร้างสินค้าได้ กรุณาลองใหม่อีกครั้ง');
    }
  }
  async findAll(): Promise<Product[]> {
    return this.productModel.find().exec();
  }

  async search(searchDto: SearchProductDto): Promise<Product[]> {
    const query: any = {};

    if (searchDto.name) {
      query.name = { $regex: searchDto.name, $options: 'i' };
    }
    if (searchDto.minPrice !== undefined || searchDto.maxPrice !== undefined) {
      query.price = {};
      if (searchDto.minPrice !== undefined) {
        query.price.$gte = searchDto.minPrice;
      }
      if (searchDto.maxPrice !== undefined) {
        query.price.$lte = searchDto.maxPrice;
      }
    }
    if (searchDto.color) {
      query.colors = { $in: [searchDto.color] };
    }
    let findQuery = this.productModel.find(query);
    if (searchDto.sortBy) {
      const sortOptions: Record<string, any> = {
        'price_asc': { price: 1 },
        'price_desc': { price: -1 },
        'name_asc': { name: 1 },
        'name_desc': { name: -1 },
        'createdAt_desc': { createdAt: -1 },
        'createdAt_asc': { createdAt: 1 },
      };
      findQuery = findQuery.sort(sortOptions[searchDto.sortBy]);
    }
    return findQuery.exec();
  }
  async findOne(id: string): Promise<Product> {
    const product = await this.productModel.findById(id).exec();

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const updatedProduct = await this.productModel
      .findByIdAndUpdate(
        id,
        updateProductDto,
        { new: true }
      )
      .exec();

    if (!updatedProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return updatedProduct;
  }
  async remove(id: string): Promise<Product> {
    const deletedProduct = await this.productModel.findByIdAndDelete(id).exec();

    if (!deletedProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return deletedProduct;
  }
} 
