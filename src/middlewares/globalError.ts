import { ErrorRequestHandler, Response } from 'express';
import { z } from 'zod';
import { HTTPSTATUS } from '../config/http-config';
import { AppError } from '../shared/utils/app-error';

const formatZodErrors = (res: Response, error: z.ZodError) => {
    const errors = error?.issues?.map((err)=>(
        {
            field: err.path.join("."),
            message: err.message
        }
    ));
    return res.status(HTTPSTATUS.BAD_REQUEST).
    json({
        status: "fail",
        message: "Validation failed",
        errors
    });
}


export const errorHandler: ErrorRequestHandler = (err, req, res, next): any => {
    if (err instanceof z.ZodError) {
        return formatZodErrors(res, err);
    }

    if (err instanceof AppError) {
        const statusLabel = err.statusCode >= HTTPSTATUS.INTERNAL_SERVER_ERROR ? "error" : "fail";
        return res.status(err.statusCode).
            json({
                status: statusLabel,
                message: err.message,
                errorCode: err.errorCode
            })
    }

    return res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).
    json({
        status: "error",
        message: "Internal Server Error",
        errorCode: err.message
    });
} 