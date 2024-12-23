import { HttpService } from '@nestjs/axios';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { lastValueFrom } from 'rxjs';
import { JwtService } from 'src/services/jwt.service';
import { ClasificationResponseDTO } from './dto/category.dto';

@Injectable()
export class CategoriesService extends PrismaClient implements OnModuleInit {

    constructor(
        private readonly jwtService: JwtService,
        private readonly http: HttpService
    ) {
        super();
    }

    async onModuleInit() {
        await this.$connect();
    }

    async getCategories(): Promise<ClasificationResponseDTO[]> {
        let response: ClasificationResponseDTO[] = [];
        //? Get warehouses from HP
        const warehouses = await this.warehouse.findMany({
            where: {
                businessId: 1 //? 1 is HP
            }
        });
        //TODO: remove this, use the token from the jwt service instead
        const token = await this.jwtService.generateToken();
        //TODO: Put this in a config file
        const baseUrl = "https://hipermaxi.com/tienda-api/api/v1/markets/clasificaciones";
        for (let cont = 0; cont < warehouses.length; cont++) {
            const warehouse = warehouses[cont];
            const [idMarket, idSucursal] = warehouse.metadata.split("-");
            const url = `${baseUrl}?idMarket=${idMarket}&idSucursal=${idSucursal}`;
            //? HTTP Request
            const httpResponse = await lastValueFrom(this.http.get<ClasificationResponseDTO>(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }));
            if (httpResponse.data) {
                for (let cont_data = 0; cont_data < httpResponse.data.Dato.length; cont_data++) {
                    const warehouseCategories = httpResponse.data.Dato[cont_data];
                    for (let cont_category = 0; cont_category < warehouseCategories.Categorias.length; cont_category++) {
                        const category = warehouseCategories.Categorias[cont_category];
                        //? Check if category exists
                        const categoryExists = await this.productCategory.findFirst({
                            where: {
                                warehouseId: warehouse.id,
                                metadata: category.IdCategoria.toString() //? HP metadata is IdCategoria
                            }
                        });
                        if (!categoryExists) {
                            //* Create category
                            await this.productCategory.create({
                                data: {
                                    warehouseId: warehouse.id,
                                    metadata: category.IdCategoria.toString(),
                                    name: category.Descripcion
                                }
                            });
                        }
                    }
                }
            }
            response.push(httpResponse.data);
        }
        return response;
    }
}
