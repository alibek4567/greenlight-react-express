import type { FieldErrors } from "@greenlight/shared";
import type z from "zod";
import { HttpError, ValidationError } from "./errors.js";

function toFieldsErrors(error: z.ZodError): FieldErrors {
    const fields = new Map<string, string>();

    for(const issue of error.issues) {
        const paths = issue.code === "unrecognized_keys" ? issue.keys.map((key) => [...issue.path, key]) : [issue.path];
        const message = issue.code === "unrecognized_keys" ? "is not a known field" : issue.message;

        for (const path of paths) {
            const name = path.join(".");
            if (!fields.has(name)) fields.set(name, message);
        }
    }

    return Object.fromEntries(fields);
}

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
        throw new HttpError(400, "body must be a JSON object");
    }

    const result = schema.safeParse(input);
    if (!result.success) throw new ValidationError(toFieldsErrors(result.error));

    return result.data;
}