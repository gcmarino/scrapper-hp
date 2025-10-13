import { forwardRef, Module } from '@nestjs/common';
import { FidalgaService } from './fidalga.service';
import { FidalgaController } from './fidalga.controller';
import { ServicesModule } from 'src/services/services.module';

@Module({
  controllers: [FidalgaController],
  imports: [forwardRef(() => ServicesModule)],
  providers: [FidalgaService],
  exports: [FidalgaService]
})
export class FidalgaModule {}
