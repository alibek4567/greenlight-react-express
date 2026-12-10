import express, {type RequestHandler } from "express";
import { HttpError } from "../errors.js";

const requireJson: RequestHandler = (req, _res, next) => {
    const type = req.is("application/json");
    if(type === null) throw new HttpError(400, "body must not be empty");
    if(type === false) throw new HttpError(415, "body must be sent as application/json");
    next();
}

const parseJson = express.json({
    limit: "1mb",
    verify: (_req, _res, buf) => {
        if(buf.length === 0) throw new HttpError(400, "body must not be empty");
    }
})

export const jsonBody: RequestHandler[] = [requireJson, parseJson];