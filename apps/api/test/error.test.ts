import { afterEach, describe, expect, it, vi } from "vitest";
import { loadConfig } from "../src/config";
import { createApp } from "../src/app";
import express from "express";
import request from "supertest";
import { errorHandler } from "../src/middleware/errors";

const app = createApp(loadConfig({NODE_ENV: "test"}));

afterEach(() => {
    vi.restoreAllMocks();
})

describe("routing errors", () => {
    it.each(["/v1/nope", "/v1/movies/abc", "/v1/movies/0", "/v1/movies/-1"])(
        "returns a JSON 404 for %s",
        async (path) => {
            const res = await request(app).get(path);

            expect(res.status).toBe(404);
            expect(res.headers["content-type"]).toMatch(/application\/json/);
            expect(res.body).toEqual({error: "the requested resource could not be found"});
        }
    );
    it("returns 405 with an Allow header", async () => {
        const res = await request(app).delete("/v1/movies");

        expect(res.status).toBe(405);
        expect(res.headers.allow).toBe("POST");
        expect(res.body).toEqual({
            error: "the DELETE method is not supported for this resource",
        })
    });
    it("returns a JSON 400 for a malformed URL", async () => {
        const res = await request(app).get("/v1/movies/%zz");

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "bad request" });
    });
});

describe("unexpected errors", () => {
    it("logs the error and hides it from the client", async () => {
        const log = vi.spyOn(console, "error").mockImplementation(() => {});
        const broken = express();
        broken.get("/", async () => {
            throw new Error("password is hunter2");
        });
        broken.use(errorHandler);

        const res = await request(broken).get("/");

        expect(res.status).toBe(500);
        expect(res.text).not.toContain("hunter2");
        expect(res.body).toEqual({
            error: "the server encountered a problem and could not process your request",
        })
        expect(log).toHaveBeenCalledOnce();
    })
})