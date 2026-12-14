import type { Movie, MovieInput } from "@greenlight/shared";
import type { Pool } from "pg";

export interface MovieModel {
    insert(input: MovieInput): Promise<Movie>;
    get(id: number): Promise<Movie | undefined>;
}

type MovieRow = Omit<Movie, "id"> & {id: string};

const columns = "id, title, year, runtime, genres, version";

function toMovie(row: MovieRow): Movie {
    return {...row, id: Number(row.id)};
}

export function createMovieModel(pool: Pool): MovieModel {
    return {
        async insert(input) {
            const { rows } = await pool.query<MovieRow>(
                `INSERT INTO movies (title, year, runtime, genres) VALUES ($1, $2, $3, $4) RETURNING ${columns}`,
                [input.title, input.year, input.runtime, input.genres],
            );
            return toMovie(rows[0]!);
        },
        async get(id) {
            const { rows } = await pool.query<MovieRow>(
                `SELECT ${columns} FROM movies WHERE id = $1`, 
                [id],
            )
            return rows[0] && toMovie(rows[0]);
        }
    }
}