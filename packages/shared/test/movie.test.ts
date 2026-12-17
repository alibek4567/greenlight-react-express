// packages/shared/test/movie.test.ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { MovieInputSchema, MovieUpdateSchema } from "../src/movie.js";

const valid = { title: "Moana", year: 2016, runtime: 107, genres: ["animation"] };

afterEach(() => {
  vi.useRealTimers();
});

function firstError(change: Record<string, unknown>) {
  const result = MovieInputSchema.safeParse({ ...valid, ...change });
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe("MovieInputSchema", () => {
  it("trims text", () => {
    const movie = MovieInputSchema.parse({ ...valid, title: "  Moana  " });
    expect(movie.title).toBe("Moana");
  });

  it.each([
    ["a missing title", { title: undefined }, "must be provided"],
    ["a numeric title", { title: 5 }, "must be a string"],
    ["a long title", { title: "x".repeat(501) }, "must not be more than 500 characters"],
    ["a text year", { year: "2016" }, "must be a whole number"],
    ["a fractional runtime", { runtime: 1.5 }, "must be a whole number"],
    ["a zero runtime", { runtime: 0 }, "must be more than 0"],
    ["no genres", { genres: [] }, "must contain at least 1 genre"],
    ["six genres", { genres: ["a", "b", "c", "d", "e", "f"] }, "must not contain more than 5 genres"],
    ["duplicate genres", { genres: ["war", " war"] }, "must not contain duplicates"],
    ["an unknown field", { rating: 5 }, 'Unrecognized key: "rating"'],
  ])("rejects %s", (_name, change, message) => {
    expect(firstError(change)).toBe(message);
  });

  it("compares the year with today's date", () => {
    vi.useFakeTimers({ now: new Date("2030-06-01") });

    expect(firstError({ year: 2030 })).toBeUndefined();
    expect(firstError({ year: 2031 })).toBe("must not be in the future");
  });
});

describe("MovieUpdateSchema", () => {
  it("accepts any subject of the fields", () => {
    expect(MovieUpdateSchema.parse({ runtime: 100})).toEqual({ runtime: 100 });
    expect(MovieUpdateSchema.parse({})).toEqual({});
  })

  it.each([
    ["a blank title", { title: " "}, "must not be blank"],
    ["a null year", { year: null }, "must be a whole number"],
    ["a new id", { id: 7 }, `Unrecognized key: "id"`],
  ])("rejects %s", (_name, change, message) => {
    const result = MovieUpdateSchema.safeParse(change);

    expect(result.error?.issues[0]?.message).toBe(message)
  })
})