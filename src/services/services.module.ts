import { Module } from '@nestjs/common';
import { JwtService } from './jwt.service';
import { AxiosModule } from 'src/axios/axios.module';

@Module({
    providers: [JwtService],
    exports: [JwtService],
    imports: [AxiosModule]
})
export class ServicesModule {}
