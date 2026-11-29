import type { Config } from "./config.js";
import express from "express";
import { healthcheckHandler } from "./handlers/healthcheck.js";

export function createApp(config: Config) {
    const app = express();

    app.get("/v1/healthcheck", healthcheckHandler(config));
    
    return app;
}