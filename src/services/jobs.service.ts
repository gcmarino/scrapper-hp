import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ProductsService } from 'src/hipermaxi/products/products.service';

@Injectable()
export class JobsService {

    private readonly logger = new Logger(JobsService.name);

    constructor(
        @Inject(forwardRef(() => ProductsService))
        private readonly productsService: ProductsService) {
    }

    // @Cron('0 * * * * *')
    extractor() {
        this.productsService.getAllProducts(new AbortController().signal);
    } 
}
