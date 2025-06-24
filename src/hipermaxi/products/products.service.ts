import { HttpService } from '@nestjs/axios';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient, ProductCategory, Warehouse } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { HipermaxiCategoryResponseDTO, HipermaxiProductData } from './dto/product.dto';
import { DateService } from 'src/services/date.service';
import { LoggerService } from 'src/services/logger.service';
import { AxiosResponse } from 'axios';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ProductsService extends PrismaClient implements OnModuleInit {

  logger = new Logger(ProductsService.name);

  constructor(
    private readonly http: HttpService,
    private readonly loggerService: LoggerService,
    private readonly dateService: DateService
  ) {
    super();
  }

  async onModuleInit() {
    await this.$connect();
  }

  async getAllProducts() {

    //? Get warehouses
    const warehouses = await this.warehouse.findMany({
      where: {
        businessId: 1 //? 1 is HP
      }
    });

    const dateId = await this.dateService.getDateId();

    //TODO: Put this in a config file
    const baseUrl = "https://hipermaxi.com/tienda-api/api/v1/public/productos";

    for (let cont_warehouses = 0; cont_warehouses < warehouses.length; cont_warehouses++) {
      const warehouse = warehouses[cont_warehouses];
      const [idMarket, idSucursal] = await this.extractMetadata(warehouse.metadata);
      //Todo: change for businessId
      const categories: ProductCategory[] = await this.getCategories(warehouse.id);
      //? ----

      await Promise.all(categories.map(category => this.productsCategoryLoop(category, warehouse, dateId, baseUrl, idMarket, idSucursal, category.metadata)));

    }
    return { ok: true };
  }

  //* HTTP Extraction loop
  async productsCategoryLoop(category: ProductCategory, warehouse: Warehouse, dateId: number, baseUrl: string, idMarket: string, idSucursal: string, idCategory: string, itemsPerPage: number = 50) {
    
    let page = 1;
    while (true) {
      this.logger.log(`Getting products from ${category.name} in ${warehouse.name} page ${page}`);
      const [products, breakCondition] = await this.getHTTPRequest(baseUrl, idMarket, idSucursal, category.metadata, page);
      if (breakCondition) break;
      this.logger.log(`Total products: ${products.length}`);
      await Promise.all(products.map(product => this.saveProductData(product, category, dateId, warehouse)));
      page++;
    }

  }

  //* Extract metadata from each warehouse
  async extractMetadata(metadata: string): Promise<[string, string]> {
    //! Metada should be like this: idMarket-idSucursal
    if (!metadata) {
      await this.loggerService.saveLog("Metadata is required", this.constructor.name);
      throw new Error("Metadata is required");
    }
    const [idMarket, idSucursal] = metadata.split("-");
    if (!idMarket || !idSucursal) {
      await this.loggerService.saveLog("Metadata is invalid", this.constructor.name);
      throw new Error("Metadata is invalid");
    }
    return [idMarket, idSucursal];
  }

  //* Get categories from the business
  async getCategories(businessId: number): Promise<ProductCategory[]> {
    const categories = await this.productCategory.findMany({
      where: {
        warehouseId: businessId,
        state: true
      }
    });
    if (categories.length === 0) {
      await this.loggerService.saveLog("No categories found", this.constructor.name);
      throw new Error("No categories found");
    }
    return categories;
  }

  //* Get HTTP Petitions
  async getHTTPRequest(baseUrl: string, idMarket: string, idSucursal: string, idCategory: string, page: number, itemsPerPage: number = 50): Promise<[HipermaxiCategoryResponseDTO['Dato'], boolean]> {
    const url = `${baseUrl}?idMarket=${idMarket}&idLocatario=${idSucursal}&idCategoria=${idCategory}&Pagina=${page}&Cantidad=${itemsPerPage}`;
    let httpResponse: AxiosResponse<HipermaxiCategoryResponseDTO> | null = null;

    try {
      httpResponse = await lastValueFrom(this.http.get<HipermaxiCategoryResponseDTO>(url));
    } catch (error) {
      await this.loggerService.saveLog(`Error getting data from ${url}`, this.constructor.name);
      return [[], false];
    }

    if (!httpResponse || !httpResponse.data || !httpResponse.data.Dato || httpResponse.data.Dato.length === 0) {
      await this.loggerService.saveLog(`No data found in ${url}`, this.constructor.name);
      return [[], true];
    }


    return [httpResponse.data.Dato, false];
  }

  //* Save product data
  async saveProductData(product: HipermaxiProductData, category: ProductCategory, dateId: number, warehouse: Warehouse) {
    this.logger.log(`Saving product ${product.IdProducto} in category ${category.name} and warehouse ${warehouse.name}`);

    await this.product.upsert({
      where: {
        id: product.IdProducto
      },
      update: {
        description: product.Descripcion,
        categoryId: category.id,
      },
      create: {
        id: product.IdProducto,
        description: product.Descripcion,
        categoryId: category.id,
      },
    });
    const [price, stock] = await Promise.all(
      [
        this.price.findFirst({
          where: {
            productId: product.IdProducto,
            dateId: dateId,
            warehouseId: warehouse.id
          }
        }),
        this.stock.findFirst({
          where: {
            productId: product.IdProducto,
            dateId: dateId,
            warehouseId: warehouse.id
          }
        })
      ]);
    const pendingInsertions: Promise<any>[] = [];
    if (!price) {
      pendingInsertions.push(this.price.create({
        data: {
          productId: product.IdProducto,
          dateId: dateId,
          price: product.PrecioVenta,
          offerPrice: product.PrecioOferta,
          warehouseId: warehouse.id
        }
      }));
    }
    if (!stock) {
      pendingInsertions.push(this.stock.create({
        data: {
          productId: product.IdProducto,
          dateId: dateId,
          stock: product.Stock,
          warehouseId: warehouse.id
        }
      }));
    }
    await Promise.all(pendingInsertions);
    this.logger.log(`Product ${product.IdProducto} saved successfully in category ${category.name} and warehouse ${warehouse.name}`);
  }
}
