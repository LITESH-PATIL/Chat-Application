import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";
import { Repository } from "./auth-repository";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcrypt";
import type { signInInput, signUpInput } from "./auth-types";
import { registerSchema } from "./auth-validation";
import { Prisma } from "../../../db/generated/prisma/client";


export class Service {

    private readonly repo: Repository;

    constructor(repo: Repository) {
        this.repo = repo;
    }

    public async signup(data: signUpInput) {
        const parsed = registerSchema.safeParse(data);

        if (!parsed.success) {
            const message = fromZodError(parsed.error).message;
            throw new AppError(ErrorCode.VALIDATION_ERROR, message);
        }

        try {

            const hashPassword = await bcrypt.hash(data.password, 10);

            const account = await this.repo.createUser({
                ...data,
                password: hashPassword
            })




        } catch (error: any) {
            if (error instanceof AppError) {
                throw error;
            }

            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                const targets = (error.meta?.target as string) || "";

                if (targets.includes('email')) {
                    throw new AppError(ErrorCode.CONFLICT, "Email already registered");
                }
                if (targets.includes('username')) {
                    throw new AppError(ErrorCode.CONFLICT, "Username already taken");
                }
            }


            throw error;
        }

    }

}