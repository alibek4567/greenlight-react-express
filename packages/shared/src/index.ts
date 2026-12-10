// packages/shared/src/index.ts
export * from "./movie.js";

export const API_VERSION = "1.0.0";

export type FieldErrors = Record<string, string>;

export type ErrorResponse = {error: string | FieldErrors};