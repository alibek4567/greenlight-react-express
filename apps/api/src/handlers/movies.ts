import type { RequestHandler } from "express";
import { readIdParam } from "../params.js";
import { MovieInputSchema } from "@greenlight/shared";
import { validate } from "../validate.js";
import type { MovieModel } from "../models/movies.js";
import { notFound } from "../errors.js";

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