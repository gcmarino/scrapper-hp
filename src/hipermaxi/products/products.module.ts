import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { HttpModule } from '@nestjs/axios';
import { AxiosModule } from 'src/axios/axios.module';
import { ServicesModule } from 'src/services/services.module';

@Module({
  imports: [AxiosModule, ServicesModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService]
})
export class ProductsModule {}
