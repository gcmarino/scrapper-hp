import { Controller, Get, Req, Version } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // @Version('1')
  @Get()
  getProducts(@Req() req: Request) {
    const abortController = new AbortController();
    req.on('close', () => {
      abortController.abort();
    });
    return this.productsService.getAllProducts(abortController.signal);
  }

}
