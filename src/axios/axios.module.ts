import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import * as https from 'https'
@Module({
    imports: [HttpModule.registerAsync({
        useFactory: () => ({
            timeout: 5000,
            maxRedirects: 5,
            httpsAgent: new https.Agent({ rejectUnauthorized: false }),
        })
    })],
    exports: [HttpModule]
})
export class AxiosModule { }
