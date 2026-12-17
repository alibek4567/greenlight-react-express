// apps/api/test/movies.test.ts
import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { fakeMovieModel, testApp } from "./helpers.js";

const moana = {
  title: "Moana",
  year: 2016,
  runtime: 107,
  genres: ["animation", "adventure"],
};

describe("GET /v1/movies/:id", () => {
  it("returns a saved movie", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);

    const res = await request(testApp(movies)).get(`/v1/movies/${saved.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ movie: saved });
  });

  it("returns 404 for a movie that doesn't exist", async () => {
    const res = await request(testApp()).get("/v1/movies/123");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "the requested resource could not be found" });
  });
});

describe("POST /v1/movies", () => {
  const app = testApp();

  it("saves a valid movie", async () => {
    const res = await request(app).post("/v1/movies").send(moana);

    expect(res.status).toBe(201);
    expect(res.headers.location).toBe(`/v1/movies/${res.body.movie.id}`);
    expect(res.body).toEqual({ movie: { ...moana, id: 1, version: 1 } });

    const saved = await request(app).get(res.headers.location!);
    expect(saved.body).toEqual(res.body);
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

  it("hides database errors", async () => {
    const broken = fakeMovieModel();
    broken.insert = async () => {
      throw new Error("connect ECONNREFUSED 127.0.0.1:5432");
    };
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await request(testApp(broken)).post("/v1/movies").send(moana);

    expect(res.status).toBe(500);
    expect(res.text).not.toContain("ECONNREFUSED");
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});

describe("PATCH /v1/movies/:id", () => {
  it("changes only the fields it gets", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);
    const app = testApp(movies);

    const res = await request(app).patch(`/v1/movies/${saved.id}`).send({ runtime: 108 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ movie: { ...saved, runtime: 108, version: 2 } });

    const reread = await request(app).get(`/v1/movies/${saved.id}`);
    expect(reread.body).toEqual(res.body);
  });

  it("checks the fields with the same rules", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);

    const res = await request(testApp(movies))
      .patch(`/v1/movies/${saved.id}`)
      .send({ year: null, version: 5 });

    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      error: { year: "must be a whole number", version: "is not a known field" },
    });
  });

  it("returns 404 for a movie that doesn't exist", async () => {
    const res = await request(testApp()).patch("/v1/movies/123").send({ runtime: 108 });

    expect(res.status).toBe(404);
  });

  it("returns 409 when X-Expected-Version is out of date", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);
    const app = testApp(movies);
    const patch = () =>
      request(app)
        .patch(`/v1/movies/${saved.id}`)
        .set("X-Expected-Version", "1")
        .send({ runtime: 108 });

    expect((await patch()).status).toBe(200);

    const res = await patch();
    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      error: "unable to update the record due to an edit conflict, please try again",
    });
  });

  it("returns 409 when someone else saves first", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);

    // Another request saves the movie just after this one reads it.
    const read = movies.get;
    movies.get = async (id) => {
      const movie = await read(id);
      await movies.update({ ...movie!, title: "Moana (2016)" });
      return movie;
    };

    const res = await request(testApp(movies))
      .patch(`/v1/movies/${saved.id}`)
      .send({ runtime: 108 });

    expect(res.status).toBe(409);
    expect(await read(saved.id)).toMatchObject({ title: "Moana (2016)", runtime: 107 });
  });
});

describe("DELETE /v1/movies/:id", () => {
  it("deletes a movie once", async () => {
    const movies = fakeMovieModel();
    const saved = await movies.insert(moana);
    const app = testApp(movies);

    const res = await request(app).delete(`/v1/movies/${saved.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "movie successfully deleted" });

    expect((await request(app).get(`/v1/movies/${saved.id}`)).status).toBe(404);
    expect((await request(app).delete(`/v1/movies/${saved.id}`)).status).toBe(404);
  });

  it("lists the new methods in Allow", async () => {
    const res = await request(testApp()).put("/v1/movies/1").send(moana);

    expect(res.status).toBe(405);
    expect(res.headers.allow).toBe("GET, HEAD, PATCH, DELETE");
  });
});