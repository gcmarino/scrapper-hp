import { z } from 'zod';
import { config } from 'dotenv';

config(); 

interface EnvVars {
    PORT: number;
    DATABASE_URL: string;
}

const envSchema = z.object({
    PORT: z.coerce.number(),
    DATABASE_URL: z.string()
});

export const envs = envSchema.parse(process.env) as EnvVars;