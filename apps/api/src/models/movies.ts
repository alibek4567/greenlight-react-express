import type { Movie, MovieInput } from "@greenlight/shared";
import type { Pool } from "pg";

export interface MovieModel {
    insert(input: MovieInput): Promise<Movie>;
    get(id: number): Promise<Movie | undefined>;
    update(movie: Movie): Promise<Movie | undefined>;
    delete(id: number): Promise<boolean>;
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
        },
        async update(movie) {
            const { rows } = await pool.query<MovieRow>(
                `UPDATE movies SET title = $1, year = $2, runtime = $3, genres = $4, version = version + 1 WHERE id = $5 AND version = $6 RETURNING ${columns}`,
                [movie.title, movie.year, movie.runtime, movie.genres, movie.id, movie.version]
            )
            return rows[0] && toMovie(rows[0]);
        },
        async delete(id) {
            const { rowCount } = await pool.query(
                "DELETE FROM movies WHERE id = $1",
                [id]
            )
            return rowCount === 1;
        }
    }
}