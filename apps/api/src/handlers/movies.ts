import type { RequestHandler } from "express";
import { readIdParam } from "../params.js";
import { MovieInputSchema, MovieUpdateSchema } from "@greenlight/shared";
import { validate } from "../validate.js";
import type { MovieModel } from "../models/movies.js";
import { editConflict, notFound } from "../errors.js";

export function showMovieHandler(movies: MovieModel): RequestHandler {
    return async (req, res) => {
        const id = readIdParam(req);

       const movie = await movies.get(id);
       if(!movie) throw notFound();
        
        res.json({movie});
    }
}

export function createMovieHandler(movies: MovieModel): RequestHandler {
    return async (req, res) => {
        const input = validate(MovieInputSchema, req.body);
        
        const movie = await movies.insert(input);

        res.status(201).location(`/v1/movies/${movie.id}`).json({ movie });
    }
}

export function updateMovieHandler(movies: MovieModel): RequestHandler {
    return async (req, res) => {
        const id = readIdParam(req);
        const changes = validate(MovieUpdateSchema, req.body);

        const movie = await movies.get(id);
        if(!movie) throw notFound();

        const expected = req.get("X-Expected-Version");
        if(expected !== undefined && expected !== String(movie.version)) throw editConflict();

        const updated = await movies.update({ ...movie, ...changes });
        if(!updated) throw editConflict();

        res.json({ movie: updated });
    }
}

export function deleteMovieHandler(movies: MovieModel): RequestHandler {
    return async (req, res) => {
        const id = readIdParam(req);

        const deleted = await movies.delete(id);
        if(!deleted) throw notFound();

        res.json({ message: "movie successfully deleted" })
    }
}