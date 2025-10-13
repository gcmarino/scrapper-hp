import { Controller, Get } from '@nestjs/common';
import { FidalgaService } from './fidalga.service';

@Controller('fidalga')
export class FidalgaController {
  constructor(private readonly fidalgaService: FidalgaService) {}


  @Get()
  extractProducts() {
    return this.fidalgaService.initExtraction();
  }
}
