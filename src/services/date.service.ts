import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import * as moment from "moment";

@Injectable()
export class DateService extends PrismaClient implements OnModuleInit {


    constructor() {
        super();
    }

    async onModuleInit() {
        await this.$connect();
    }

    async getDateId() {
        const currentDate = moment().format('YYYY-MM-DD');
        const dateId = await this.date.findFirst({
            where: {
                date: new Date(currentDate)
            }
        });
        if (dateId) {
            return dateId.id;
        } else {
            const newDate = await this.date.create({
                data: {
                    date: new Date(currentDate)
                }
            });
            return newDate.id;
        }
    }
}