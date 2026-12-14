import pg from "pg";
import type { Config } from "./config.js";

export async function openDB(config: Config["db"]): Promise<pg.Pool> {
    const pool = new pg.Pool({
        connectionString: config.url,
        max: config.maxConns,
        idleTimeoutMillis: config.idleTimeouts,
        connectionTimeoutMillis: 5_000,
    })

    pool.on("error", (err) => {
        console.error("idle database connection failed", err);
    })

    try {
        await pool.query("SELECT 1");
    } catch (err) {
        await pool.end();
        throw err;
    }

    return pool;
}