// apps/api/test/helpers.ts
import type { Movie } from "@greenlight/shared";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import type { MovieModel } from "../src/models/index.js";

// Keeps movies in a Map, so API tests run without Postgres.
export function fakeMovieModel(): MovieModel {
  const movies = new Map<number, Movie>();
  let nextId = 1;

  return {
    async insert(input) {
      const movie = { ...input, id: nextId++, version: 1 };
      movies.set(movie.id, movie);
      return movie;
    },
    async get(id) {
      return movies.get(id);
    },
  };
}

export const testConfig = loadConfig({
  NODE_ENV: "test",
  DATABASE_URL: "postgres://localhost/unused",
});

export function testApp(movies: MovieModel = fakeMovieModel()) {
  return createApp(testConfig, { movies });
}