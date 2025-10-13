import { forwardRef, Module } from '@nestjs/common';
import { JwtService } from './jwt.service';
import { AxiosModule } from 'src/axios/axios.module';
import { DateService } from './date.service';
import { LoggerService } from './logger.service';
import { JobsService } from './jobs.service';
import { ProductsModule } from 'src/hipermaxi/products/products.module';
import { FidalgaModule } from 'src/fidalga/fidalga.module';

@Module({
    providers: [JwtService, DateService, LoggerService, JobsService],
    exports: [JwtService, DateService, LoggerService],
    imports: [AxiosModule, forwardRef( () => ProductsModule),FidalgaModule]
})
export class ServicesModule {}
