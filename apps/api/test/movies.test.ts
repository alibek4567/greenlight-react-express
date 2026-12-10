// apps/api/test/movies.test.ts
import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

const app = createApp(loadConfig({ NODE_ENV: "test" }));

describe("GET /v1/movies/:id", () => {
  it("wraps the movie in an envelope", async () => {
    const res = await request(app).get("/v1/movies/123");

    expect(res.status).toBe(200);
    expect(res.body.movie).toMatchObject({ id: 123, title: "Casablanca" });
  });
});

const moana = {
  title: "Moana",
  year: 2016,
  runtime: 107,
  genres: ["animation", "adventure"],
};

describe("POST /v1/movies", () => {
  it("accepts a valid movie", async () => {
    const res = await request(app).post("/v1/movies").send(moana);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ input: moana });
  });

  it("returns 422 with one message per field", async () => {
    const res = await request(app)
      .post("/v1/movies")
      .send({ ...moana, title: " ", year: 1800, genres: ["drama", ""], rating: 5 });

    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      error: {
        title: "must not be blank",
        year: "must be 1888 or later",
        "genres.1": "must not be blank",
        rating: "is not a known field",
      },
    });
  });

  it("reports every missing field", async () => {
    const res = await request(app).post("/v1/movies").send({});

    expect(res.status).toBe(422);
    expect(Object.keys(res.body.error)).toEqual(["title", "year", "runtime", "genres"]);
  });

  it.each([
    ["broken JSON", "application/json", '{"title":', 400, "body contains badly-formed JSON"],
    ["a bare string", "application/json", '"Moana"', 400, "body contains badly-formed JSON"],
    ["an array", "application/json", "[1]", 400, "body must be a JSON object"],
    ["an empty body", "application/json", "", 400, "body must not be empty"],
    ["XML", "application/xml", "<a/>", 415, "body must be sent as application/json"],
  ])("rejects %s", async (_name, type, body, status, error) => {
    const res = await request(app).post("/v1/movies").set("Content-Type", type).send(body);

    expect(res.status).toBe(status);
    expect(res.body).toEqual({ error });
  });

  it("rejects a body over 1 MB", async () => {
    const res = await request(app)
      .post("/v1/movies")
      .send({ title: "x".repeat(1024 * 1024) });

    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: "body is too large" });
  });
});