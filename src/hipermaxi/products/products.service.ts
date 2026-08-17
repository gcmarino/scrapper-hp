import { HttpService } from '@nestjs/axios';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaClient, ProductCategory, Warehouse } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { HipermaxiCategoryResponseDTO, HipermaxiProductData } from './dto/product.dto';
import { DateService } from 'src/services/date.service';
import { LoggerService } from 'src/services/logger.service';
import { AxiosResponse } from 'axios';
import { chromium, Page } from 'playwright';

interface Cookie {
  name: string;
  value: string;
  domain: string;
  path: string;
  expirationDate: number;
  sameSite: string;
  storeId: string;
  hostOnly: boolean;
  httpOnly: boolean;
  secure: boolean;
  session: boolean;
}

const cookies = [
  {
    "name": "uzmx",
    "value": "7f9000421bee28-81b5-4d04-835b-f1b3f681418d2-17598630986363528277833-59d6928e8418a80273",
    "domain": ".hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943376.661162,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": false,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "uzmxj",
    "value": "7f9000421bee28-81b5-4d04-835b-f1b3f681418d2-17598631001893528277571-99b19d93b278ed8337",
    "domain": ".hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": false,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__ssds",
    "value": "0",
    "domain": ".www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": false,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__ssuzjsr0",
    "value": "a9be0cd8e",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzma",
    "value": "16b90baf-421b-4f78-bb49-a35e9796ad68",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1766264185.115188,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmaj0",
    "value": "16b90baf-421b-4f78-bb49-a35e9796ad68",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmb",
    "value": "1750712184",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1766264185.115406,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmbj0",
    "value": "1759863100",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmc",
    "value": "271455270047",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943376.660715,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmcj0",
    "value": "236213731036",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmd",
    "value": "1763391375",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943376.660984,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmdj0",
    "value": "1763391377",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzme",
    "value": "1023",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1766264185.115467,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmf",
    "value": "7f900016b90baf-421b-4f78-bb49-a35e9796ad682-17598630986363528277833-0018ef8bd77de320fb852",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943376.661082,
    "sameSite": "lax",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": true,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmfj0",
    "value": "7f900016b90baf-421b-4f78-bb49-a35e9796ad682-17598631001893528277571-00163a82d2bdf94eaa737",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  },
  {
    "name": "__uzmlj0",
    "value": "0zbrlZmWPzab+zPwR6ZvPdQ4tpdUm2ePzNno2btWlN0=",
    "domain": "www.hipermaxi.com",
    "path": "/",
    "expirationDate": 1778943377,
    "sameSite": "unspecified",
    "storeId": "0",
    "hostOnly": true,
    "httpOnly": false,
    "secure": false,
    "session": false
  }
]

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

  async getAllProducts(abortSignal: AbortSignal) {

    //? Get warehouses
    const warehouses = await this.warehouse.findMany({
      where: {
        businessId: 1 //? 1 is HP
      }
    });

    const dateId = await this.dateService.getDateId();

    //TODO: Put this in a config file
    const baseUrl = "https://hipermaxi.com/tienda-api/api/v1/public/productos";

    // const cookies = await this.extractCookies("https://www.hipermaxi.com");
    const cookieHeader = this.cookiesToHeader(cookies);

    for (let cont_warehouses = 0; cont_warehouses < warehouses.length; cont_warehouses++) {
      const warehouse = warehouses[cont_warehouses];
      const [idMarket, idSucursal] = await this.extractMetadata(warehouse.metadata);
      //Todo: change for businessId
      const categories: ProductCategory[] = await this.getCategories(warehouse.id);

      for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        this.logger.log(`Starting category ${category.name} in warehouse ${warehouse.name}`);
        await this.productsCategoryLoop(category, warehouse, dateId, baseUrl, idMarket, idSucursal, abortSignal, cookieHeader);
        this.logger.log(`Finished category ${category.name} in warehouse ${warehouse.name}`);
      }

      // await Promise.all(categories.map(category => this.productsCategoryLoop(category, warehouse, dateId, baseUrl, idMarket, idSucursal, abortSignal, cookieHeader)));

    }
    this.logger.log('Finished products extraction');
    return { ok: true };
  }


  async extractCookies(targetUrl: string): Promise<Record<string, string>> {

    let page: Page | null = null;
    let browser;

    try {
      browser = await chromium.launch({
        headless: false,
      });


      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      });

      page = await context.newPage();

      await page.goto(targetUrl);

      await page.waitForTimeout(8000);

      const cookies = await context.cookies();

      const cookieMap: Record<string, string> = {};
      cookies.forEach(cookie => {
        cookieMap[cookie.name] = cookie.value;
      });

      await page.close();
      await browser.close();

      await this.loggerService.saveLog(
        `Cookies extraídas exitosamente de ${targetUrl}`,
        this.constructor.name
      );



      return cookieMap;
    } catch (error) {
      if (browser) {
        await browser.close();
      }
      await this.loggerService.saveLog(
        `Error extrayendo cookies de ${targetUrl}: ${error.message}`,
        this.constructor.name
      );
      throw error;
    }
  }

  private cookiesToHeader(cookieArray: Cookie[]): string {
    return cookieArray
      .map(c => `${c.name}=${c.value}`)
      .join('; ');
  }

  //* HTTP Extraction loop
  async productsCategoryLoop(category: ProductCategory, warehouse: Warehouse, dateId: number, baseUrl: string, idMarket: string, idSucursal: string, abortSignal: AbortSignal, cookies: string) {

    let page = 1;
    while (true) {
      if (abortSignal.aborted) {
        this.logger.warn(`Aborting extraction for category ${category.name} in warehouse ${warehouse.name}`);
        break;
      }
      this.logger.log(`Getting products from ${category.name} in ${warehouse.name} page ${page}`);
      const [products, breakCondition] = await this.getHTTPRequest(baseUrl, idMarket, idSucursal, category.metadata, cookies, page);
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
  async getHTTPRequest(baseUrl: string, idMarket: string, idSucursal: string, idCategory: string, cookies: string, page: number, itemsPerPage: number = 50): Promise<[HipermaxiCategoryResponseDTO['Dato'], boolean]> {
    const url = `${baseUrl}?idMarket=${idMarket}&idLocatario=${idSucursal}&idCategoria=${idCategory}&Pagina=${page}&Cantidad=${itemsPerPage}`;
    console.log(`Requesting URL: ${url}`);
    let httpResponse: AxiosResponse<HipermaxiCategoryResponseDTO> | null = null;

    try {
      httpResponse = await lastValueFrom(this.http.get<HipermaxiCategoryResponseDTO>(url, {
        headers: {
          // 'Cookie': cookies,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Sec-Fetch-Dest': 'empty',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Site': 'same-origin',
          'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
          'Sec-Ch-Ua-Mobile': '?0',
          'Sec-Ch-Ua-Platform': '"Windows"',
          'Referer': 'https://hipermaxi.com/', // Ajusta según el sitio
          'Origin': 'https://hipermaxi.com'    // Ajusta según el sitio
        }
      }));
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
  }
}
