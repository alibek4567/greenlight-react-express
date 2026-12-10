import type { Config } from "./config.js";
import express from "express";
import { healthcheckHandler } from "./handlers/healthcheck.js";
import { errorHandler, methodNotAllowed, notFOundHandleer } from "./middleware/errors.js";
import { jsonBody } from "./middleware/json-body.js";
import { createMovieHandler, showMovieHandler } from "./handlers/movies.js";

export function createApp(config: Config) {
    const app = express();

    app.route("/v1/healthcheck").get(healthcheckHandler(config)).all(methodNotAllowed("GET", "HEAD"));
    app.route("/v1/movies").post(jsonBody, createMovieHandler()).all(methodNotAllowed("POST"))
    app.route("/v1/movies/:id").get(showMovieHandler()).all(methodNotAllowed("GET", "HEAD"));

    app.use(notFOundHandleer);
    app.use(errorHandler);

    return app;
}