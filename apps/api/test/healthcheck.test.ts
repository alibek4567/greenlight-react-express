import {describe, expect, it} from "vitest";
import { loadConfig } from "../src/config.js";
import request from "supertest";
import { testApp } from "./helpers.js";

describe("GET /v1/healthcheck", () => {
    it("reports status and environment", async () => {
        const res = await request(testApp()).get("/v1/healthcheck");

        expect(res.status).toBe(200);
        expect(res.headers["content-type"]).toMatch(/application\/json/);
        expect(res.body).toEqual({
            status: "available",
            system_info: {environment: "test", version: "1.0.0"}
        });
    })
})

describe("loadConfig", () => {
  const url = "postgres://greenlight:pa55word@localhost/greenlight";

  it("reads the database settings", () => {
    const config = loadConfig({ DATABASE_URL: url, DB_MAX_CONNS: "10" });

    expect(config.db).toEqual({ url, maxConns: 10, idleTimeoutMs: 900_000 });
  });

  it.each([
    ["an invalid port", { DATABASE_URL: url, PORT: "abc" }],
    ["a missing database URL", {}],
    ["a database URL for another scheme", { DATABASE_URL: "mysql://localhost/greenlight" }],
  ])("rejects %s", (_name, env) => {
    expect(() => loadConfig(env)).toThrow(/Invalid configuration/);
  });
});