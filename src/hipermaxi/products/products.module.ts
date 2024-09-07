import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { HttpModule } from '@nestjs/axios';
import { AxiosModule } from 'src/axios/axios.module';

@Module({
  imports: [AxiosModule],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
