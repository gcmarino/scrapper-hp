import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";



@Injectable()
export class LoggerService extends PrismaClient implements OnModuleInit {

    async onModuleInit() {
        await this.$connect();
    }

    saveLog(message: string, emitter: string = "No emitter") {
        return this.logs.create({
            data: {
                message,
                emitter
            }
        });
    }


}