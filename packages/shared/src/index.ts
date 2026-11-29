// packages/shared/src/index.ts
export const API_VERSION = "1.0.0";

export type Movie = {
    id: number;
    title: string;
    year: number;
    runtime: number; // minutes
    genres: string[];
    version: number;
};

export type ErrorResponse = {error: string};