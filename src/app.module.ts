import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HipermaxiModule } from './hipermaxi/hipermaxi.module';
import { AxiosModule } from './axios/axios.module';
import { ServicesModule } from './services/services.module';
import { ScheduleModule } from '@nestjs/schedule';
import { FidalgaModule } from './fidalga/fidalga.module';

@Module({
  imports: [
    HipermaxiModule,
    AxiosModule,
    ServicesModule,
    ScheduleModule.forRoot(),
    FidalgaModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
