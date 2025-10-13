import { Injectable, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { chromium, Page } from 'playwright';
import { DateService } from 'src/services/date.service';

interface FidalgaProduct {
    title: string;
    price: number | string | null;
    handle: string | null;
    sku: string | null;
    barcode: string | null;
    imageUrl: string | null;
    productId: number | null;
}


@Injectable()
export class FidalgaService extends PrismaClient implements OnModuleInit {

    private readonly logger = new Logger(FidalgaService.name);

    constructor(
        private readonly dateService: DateService
    ) {
        super();
    }

    async onModuleInit() {
        await this.$connect();
    }


    async initExtraction() {
        const warehouses = await this.warehouse.findMany({
            where: {
                businessId: 2 //? 2 is Fidalga
            }
        });

        const categories = await this.productCategory.findMany({
            where: {
                warehouseId: warehouses[0].id //? Only one warehouse for Fidalga
            }
        });

        const dateId = await this.dateService.getDateId();

        for (let i = 0; i < categories.length; i++) {
            const category = categories[i];
            this.logger.log(`Starting category ${category.metadata}`);
            const products = await this.extractProductsFromPage(category.metadata);
            await this.insertProducts(products, category.id, warehouses[0].id, dateId);
            this.logger.log(`Finished category ${category.name}`);
        }
    }

    async extractProductsFromPage(url: string) {
        const browser = await chromium.launch({ headless: true });

        try {
            const page = await browser.newPage();
            await page.goto(`https://www.fidalga.com/collections/${url}`);
            // await page.waitForTimeout(3000);


            let previousHeight = 0;
            while (true) {
                previousHeight = await page.evaluate('document.body.scrollHeight');

                // desplazamiento suave en pasos
                await page.evaluate((step) => {
                    return new Promise((resolve) => {
                        let y = window.scrollY;
                        const timer = setInterval(() => {
                            window.scrollBy(0, step);
                            y += step;
                            if (y + window.innerHeight >= document.body.scrollHeight) {
                                clearInterval(timer);
                                resolve(true);
                            }
                        }, 20); // mueve cada 20ms
                    });
                }, 50);

                // espera a que carguen peticiones después de cada bloque
                await page.waitForTimeout(2000);

                this.logger.log(`Scrolled to: ${previousHeight}`);

                const newHeight = await page.evaluate('document.body.scrollHeight');
                if (newHeight === previousHeight) {
                    this.logger.log("done!");
                    break;
                }
            }


            const items = await page.$$eval('.inner.product-item', elements =>
                elements.map(el => {
                    // Extraer el título
                    const titleElement = el.querySelector('.product-title');
                    const title = titleElement ? titleElement.textContent?.trim() : "No title";

                    // Extraer el JSON del producto
                    const jsonData = el.getAttribute('data-json-product');
                    let productData = null;
                    let price = null;

                    if (jsonData) {
                        try {
                            productData = JSON.parse(jsonData);
                            // El precio está en centavos, dividir entre 100
                            price = productData.variants[0]?.price / 100;
                        } catch (error) {
                            console.error('Error parsing JSON:', error);
                        }
                    }

                    // Alternativamente, extraer precio del HTML directamente
                    const priceElement = el.querySelector('.price-regular span');
                    const priceText = priceElement ? priceElement.textContent?.trim() : null;

                    const obj: FidalgaProduct = {
                        title,
                        price: price || priceText, // Usar el precio del JSON o del HTML
                        handle: productData?.handle,
                        sku: productData?.variants[0]?.sku,
                        barcode: productData?.variants[0]?.barcode,
                        imageUrl: productData?.media[0]?.src,
                        productId: productData?.id
                    };
                    return obj;
                })
            );
            return items;
        } catch (error) {
            this.logger.error("Error extracting products", error);
        } finally {
            await browser.close();
        }

    }

    async insertProducts(products: FidalgaProduct[], categoryId: number, warehouseId: number, dateId: number) {

         const pendingInsertions: Promise<any>[] = [];
        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            const productDb = await this.product.upsert({
                where: {
                    id: product.productId + 'FG'
                },
                update: {
                    description: product.title,
                    categoryId: categoryId,
                    barcode: product.barcode,
                },
                create: {
                    id: product.productId + 'FG',
                    description: product.title,
                    categoryId: categoryId,
                    barcode: product.barcode,
                },
            });

            const price = await this.price.findFirst({
                where: {
                    productId: productDb.id,
                    dateId: dateId,
                    warehouseId: warehouseId
                }
            });

           

            if (!price) {
                pendingInsertions.push(this.price.create({
                    data: {
                        productId: productDb.id,
                        dateId: dateId,
                        price: product.price ? Number(product.price) : null,
                        warehouseId: warehouseId
                    }
                }));
            }

            
            this.logger.log(`Inserted/Updated product ${product.title}`);
        }
        await Promise.all(pendingInsertions);
        this.logger.log(`All products inserted/updated for category ${categoryId} - Total: ${products.length}`);
    }

    //todo: move to a service
    async deleteOldData() {
        const dateId = await this.dateService.getDateId();
        await this.price.deleteMany({
            where: {
                dateId: { lt: dateId - 7 } 
            }
        });

        await this.stock.deleteMany({
            where: {
                dateId: { lt: dateId - 7 } 
            }
        });
    }

}
