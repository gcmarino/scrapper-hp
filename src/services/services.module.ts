import { Module } from '@nestjs/common';
import { JwtService } from './jwt.service';
import { AxiosModule } from 'src/axios/axios.module';
import { DateService } from './date.service';
import { LoggerService } from './logger.service';

@Module({
    providers: [JwtService, DateService, LoggerService],
    exports: [JwtService, DateService, LoggerService],
    imports: [AxiosModule]
})
export class ServicesModule {}
