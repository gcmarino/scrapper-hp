import { z } from 'zod';
interface EnvVars {
    PORT: number;
}

const envSchema = z.object({
    PORT: z.coerce.number()
});

export const envs = envSchema.parse(process.env) as EnvVars;