
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";

export const errorMiddleware = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
            code: error.code
        });
    }

    console.error(error);

    return res.status(ErrorCode.INTERNAL_SERVER_ERROR.statusCode).json({
        success: false,
        message: "Internal server error",
        code: ErrorCode.INTERNAL_SERVER_ERROR.code
    });
};
