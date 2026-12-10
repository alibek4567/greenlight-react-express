import type { ErrorRequestHandler, RequestHandler } from "express";
import { HttpError, notFound, ValidationError} from "../errors.js";
import { STATUS_CODES } from "node:http";
import type { ErrorResponse } from "@greenlight/shared";

export const notFOundHandleer: RequestHandler = () => {
    throw notFound();
}

export function methodNotAllowed(...allowed: string[]): RequestHandler {
    return (req, res) => {
        res.set("Allow", allowed.join(", "));
        throw new HttpError(405, `the ${req.method} method is not supported for this resource`);
    }
}

const bodyErrors: Record<string, string> = {
  "entity.parse.failed": "body contains badly-formed JSON",
  "entity.too.large": "body is too large",
  "charset.unsupported": "body must be encoded as UTF-8",
  "encoding.unsupported": "body uses an unsupported content encoding",
};

function toHttpError(err: unknown): HttpError | undefined {
    if(err instanceof HttpError) return err;
    if (!(err instanceof Error)) return undefined;

    const {status, type} = err as Error & {status?: unknown; type?: unknown };

    if (typeof status !== "number" || status < 400 || status > 499) return undefined;

    const known = typeof type === "string" ? bodyErrors[type] : undefined;
    return new HttpError(status, known ?? STATUS_CODES[status]?.toLocaleLowerCase() ?? "bad request");
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    if(res.headersSent) {
        next(err);
        return;
    }
    let httpError = toHttpError(err);
    if(!httpError) {
        console.error(`${req.method} ${req.originalUrl}`, err);
        httpError = new HttpError(500, "the server encountered a problem and could not process your request");
    }

    const body: ErrorResponse = {error: httpError instanceof ValidationError ? httpError.fields : httpError.message};
    res.status(httpError.status).json(body);
}