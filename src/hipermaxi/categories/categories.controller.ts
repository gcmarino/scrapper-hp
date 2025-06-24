import { Controller, Get, Version } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { ApiOperation } from '@nestjs/swagger';
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}


  @ApiOperation({
    deprecated: true
  })
  @Version('1')
  @Get()
  getCategories() {
    return this.categoriesService.getCategories();
  }

}
