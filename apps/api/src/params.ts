import type { Request } from "express";
import {z} from "zod";
import { notFound } from "./errors.js";

const IdSchema = z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(Number.isSafeInteger);

export function readIdParam(req: Request): number {
    const result = IdSchema.safeParse(req.params.id);
    if(!result.success) throw notFound();
    return result.data;
}    