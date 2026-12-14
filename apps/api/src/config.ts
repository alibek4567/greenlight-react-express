import {z} from "zod";

const ConfigSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
    DATABASE_URL: z.url({protocol: /^postgres(ql)?$/, error: "must be a postgress:// URL"}),
    DB_MAX_CONNS: z.coerce.number().int().min(1).default(25),
    DB_IDLE_TIMEOUT_MS: z.coerce.number().int().min(0).default(15 * 60 * 1000),
})

export type Config = {
    port: number;
    env: z.infer<typeof ConfigSchema>["NODE_ENV"];
    db: {
        url: string;
        maxConns: number;
        idleTimeoutMs: number;
    }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
    const result = ConfigSchema.safeParse(env);
    if(!result.success) {
        throw new Error(`Invalid configuration:\n${z.prettifyError(result.error)}`);
    }

    const data = result.data;
    return {
        port: data.PORT, 
        env: data.NODE_ENV,
        db: {
            url: data.DATABASE_URL,
            maxConns: data.DB_MAX_CONNS,
            idleTimeoutMs: data.DB_IDLE_TIMEOUT_MS
        }
    };
}