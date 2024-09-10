import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { RouterModule } from '@nestjs/core';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [
    ProductsModule,
    CategoriesModule,
    RouterModule.register([
      {
        path: 'hipermaxi',
        module: ProductsModule,
      },
      {
        path: 'hipermaxi',
        module: CategoriesModule,
      }
    ]),
  ]
})
export class HipermaxiModule {}
