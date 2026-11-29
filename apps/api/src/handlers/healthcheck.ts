import type { RequestHandler } from "express";
import type { Config } from "../config.js";
import { API_VERSION } from "@greenlight/shared";

export function healthcheckHandler(config: Config): RequestHandler {
    return (_req, res) => {
        res.json({
            status: "available",
            system_info: {environment: config.env, version: API_VERSION}
        })
    }
}