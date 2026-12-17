import type { FieldErrors } from "@greenlight/shared";

export class HttpError extends Error {
    readonly status: number;

    constructor(status: number, message: string) {
        super(message);
        this.name = "HttpError";
        this.status = status;
    }
}

export function notFound(): HttpError {
    return new HttpError(404, "the requested resource could not be found");
}

export class ValidationError extends HttpError {
    readonly fields: FieldErrors;

    constructor(fields: FieldErrors) {
        super(422, "validation failed");
        this.name = "ValiadtionError";
        this.fields = fields;
    }
}

export function editConflict(): HttpError {
    return new HttpError(409, "unable to update the record due to an edit conflict, please try again")
}