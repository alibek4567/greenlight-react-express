import type { Pool } from "pg";
import { createMovieModel, type MovieModel } from "./movies.js";

export type { MovieModel };

export type Models = {
    movies: MovieModel;
}

export function createModels(pool: Pool): Models {
    return { movies: createMovieModel(pool) }
}