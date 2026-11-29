import {describe, expect, it} from "vitest";
import {createApp} from "../src/app.js";
import { loadConfig } from "../src/config.js";
import request from "supertest";

describe("GET /v1/healthcheck", () => {
    it("reports status and environment", async () => {
        const app = createApp(loadConfig({NODE_ENV: "test"}));
        const res = await request(app).get("/v1/healthcheck");

        expect(res.status).toBe(200);
        expect(res.headers["content-type"]).toMatch(/application\/json/);
        expect(res.body).toEqual({
            status: "available",
            system_info: {environment: "test", version: "1.0.0"}
        });
    })
})

describe("loadConfig", () => {
    it("rejects an invalid port", () => {
        expect(() => loadConfig({PORT: "abc"})).toThrow(/Invalid configuration/);
    })
})