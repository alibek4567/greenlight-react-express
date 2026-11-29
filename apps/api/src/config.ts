import {z} from "zod";

const ConfigSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development')
})

export type Config = {
    port: number;
    env: z.infer<typeof ConfigSchema>["NODE_ENV"]
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
    const result = ConfigSchema.safeParse(env);
    if(!result.success) {
        throw new Error(`Invalid configuration:\n${z.prettifyError(result.error)}`);
    }
    return {port: result.data.PORT, env: result.data.NODE_ENV};
}