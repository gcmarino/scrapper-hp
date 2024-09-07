import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { response } from 'express';
import { CredentialsDTO, JWTHipermaxiDTO } from './dto/credentials.dto';
import { HipermaxiCategoryResponseDTO } from './dto/product.dto';

@Injectable()
export class ProductsService {

  constructor(private readonly httpService: HttpService) {

  }

  async generateToken(): Promise<string> {
    const credentials = await lastValueFrom(this.httpService.put<CredentialsDTO>("https://tienda-api.hipermaxi.com/api/v1/CuentasMarket/Anonimo-Por-Token"));
    //? Generate JWT Here
    const formData = new FormData();
    formData.append("grant_type", "password");
    formData.append("aplicacion", "5/GgKoxm7rgNS1KcMqg2nw==");
    formData.append("cuenta", "15AP0HzmYlvtsLwQlE1eNw==");
    formData.append("password", "hipermaxi");
    formData.append("CodigoAcceso", credentials.data.Dato.Codigo);
    formData.append("Token", credentials.data.Dato.Token);
    const jwt = await lastValueFrom(this.httpService.post<JWTHipermaxiDTO>("https://tienda-api.hipermaxi.com/token", formData));
    return jwt.data.access_token;
  }

  create(createProductDto: CreateProductDto) {
    return 'This action adds a new product';
  }

  findAll() {

    return `This action returns all products`;

  }

  async findOne(id: number) {
    try {
      const products = await lastValueFrom(this.httpService.get<HipermaxiCategoryResponseDTO>("https://tienda-api.hipermaxi.com/api/v1/productos?IdMarket=71&IdLocatario=71&IdCategoria=1&Pagina=1&Cantidad=50", {
        headers: {
          "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
          Authorization: `Bearer ${await this.generateToken()}`
        }
      }));
      
      const mapped = products.data.Dato.map((p) => {
        return {
          description: p.Descripcion,
          stock: p.Stock,
          price: p.PrecioVenta,
          offerPrice: p.PrecioOferta
        }
      });

      return mapped;

    } catch (error) {
      return error;
    }
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }
}
