import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FidalgaService } from 'src/fidalga/fidalga.service';
import { ProductsService } from 'src/hipermaxi/products/products.service';

@Injectable()
export class JobsService {

    private readonly logger = new Logger(JobsService.name);

    constructor(
        @Inject(forwardRef(() => ProductsService))
        private readonly productsService: ProductsService,
        @Inject(forwardRef(() => FidalgaService))
        private readonly fidalgaService: FidalgaService
    ) {
    }

    @Cron(CronExpression.EVERY_DAY_AT_2AM)
    async extractor() {
        await this.productsService.getAllProducts(new AbortController().signal);
        await this.fidalgaService.initExtraction();
        this.logger.log('Finished all extractions');
        await this.fidalgaService.deleteOldData();
        this.logger.log('Finished deleting old data');

    } 
}
