import type { RequestHandler } from "express";
import { readIdParam } from "../params.js";
import { MovieInputSchema, type Movie } from "@greenlight/shared";
import { validate } from "../validate.js";

export function showMovieHandler(): RequestHandler {
    return (req, res) => {
        const id = readIdParam(req);

        // Placeholder
        const movie: Movie = {
            id,
            title: "Casablanca",
            year: 1942,
            runtime: 102,
            genres: ["drama", "romance", "war"],
            version: 1,
        }
        res.json({movie});
    }
}

export function createMovieHandler(): RequestHandler {
    return (req, res) => {
        const input = validate(MovieInputSchema, req.body);
        res.json({input});
    }
}