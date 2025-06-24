import { Controller, Get, Version } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // @Version('1')
  @Get()
  getProducts() {
    return this.productsService.getAllProducts();
  }

}
