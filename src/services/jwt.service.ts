import { HttpService } from "@nestjs/axios";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import { lastValueFrom } from "rxjs";
import * as moment from "moment";

export interface CredentialsDTO {
    Mensaje: null;
    Errores: any[];
    ConError: boolean;
    Estado: number;
    Dato: Dato;
    MensajeTecnico: null;
    VersionAndroid: string;
    VersionIOS: string;
}

export interface Dato {
    Codigo: string;
    Token: string;
}

export interface JWTHipermaxiDTO {
    access_token: string;
    token_type: string;
    expires_in: number;
}


@Injectable()
export class JwtService extends PrismaClient implements OnModuleInit {

    private _token: string = "";

    get token(): string {
        return "";
    }

    constructor(private readonly httpService: HttpService) {
        super();
    }

    async onModuleInit() {
        await this.$connect();
    }

    async generateToken(): Promise<string> {
        try {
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
        catch (error) {
            const currentDate = moment().format("YYYY-MM-DD HH:mm:ss");
            await this.logs.create({
                data: {
                    message: `Error generating token: ${error.message} - ${currentDate}`,
                }
            });
            return "";
        }
    }
}