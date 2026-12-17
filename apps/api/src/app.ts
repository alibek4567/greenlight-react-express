import type { Config } from "./config.js";
import express from "express";
import { healthcheckHandler } from "./handlers/healthcheck.js";
import { errorHandler, methodNotAllowed, notFOundHandleer } from "./middleware/errors.js";
import { jsonBody } from "./middleware/json-body.js";
import { createMovieHandler, deleteMovieHandler, showMovieHandler, updateMovieHandler } from "./handlers/movies.js";
import type { Models } from "./models/index.js";

export function createApp(config: Config, models: Models) {
    const app = express();

    app
        .route("/v1/healthcheck")
        .get(healthcheckHandler(config))
        .all(methodNotAllowed("GET", "HEAD"));
    app
        .route("/v1/movies")
        .post(jsonBody, createMovieHandler(models.movies))
        .all(methodNotAllowed("POST"))
    app
        .route("/v1/movies/:id")
        .get(showMovieHandler(models.movies))
        .patch(jsonBody, updateMovieHandler(models.movies))
        .delete(deleteMovieHandler(models.movies))
        .all(methodNotAllowed("GET", "HEAD", "PATCH", "DELETE"));

    app.use(notFOundHandleer);
    app.use(errorHandler);

    return app;
}