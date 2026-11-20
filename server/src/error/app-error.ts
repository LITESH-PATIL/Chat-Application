import type { ErrorType } from "./error-code";

export class AppError extends Error {
    public code: string;
    public statusCode: number;

    constructor(error: ErrorType, customMessage?: string) {
        super(customMessage || error.code);
        this.code = error.code;
        this.statusCode = error.statusCode;
    }
}