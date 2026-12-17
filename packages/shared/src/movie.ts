import {z} from "zod";

const mustBe = (type: string) => ({
    error: (issue: {input?: unknown}) => issue.input === undefined ? "must be provided" : `must be ${type}`,
})

export const MovieInputSchema = z.strictObject({
    title: z.string(mustBe("a string")).trim().min(1, "must not be blank").max(500, "must not be more than 500 characters"),
    year: z.int(mustBe("a whole number")).min(1888, "must be 1888 or later").refine((year) => year <= new Date().getFullYear(), "must not be in the future"),
    runtime: z.int(mustBe("a whole number")).positive("must be more than 0"),
    genres: z.array(z.string(mustBe("a string")).trim().min(1, "must not be blank"), mustBe("a list")).min(1, "must contain at least 1 genre").max(5, "must not contain more than 5 genres").refine((genres) => new Set(genres).size === genres.length, "must not contain duplicates")
})

export type MovieInput = z.infer<typeof MovieInputSchema>;

export type Movie = MovieInput & {
    id: number;
    version: number;
}

const { shape } = MovieInputSchema;

export const MovieUpdateSchema = z.strictObject({
    title: shape.title.exactOptional(),
    year: shape.year.exactOptional(),
    runtime: shape.runtime.exactOptional(),
    genres: shape.genres.exactOptional(),
})

export type MovieUpdate = z.infer<typeof MovieUpdateSchema>;