import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { ServicesModule } from 'src/services/services.module';
import { AxiosModule } from 'src/axios/axios.module';

@Module({
  controllers: [CategoriesController],
  providers: [CategoriesService],
  imports: [AxiosModule, ServicesModule]
})
export class CategoriesModule { }
