import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";
import { Repository } from "./auth-repository";
import { fromZodError } from "zod-validation-error";
import bcrypt from "bcrypt";
import type { signInInput, signUpInput } from "./auth-types";
import { loginSchema, registerSchema } from "./auth-validation";
// import { Prisma } from "../../../db/generated/prisma/client";
import { generateSessionToken, hashSessionToken } from "../utils/session";
import { storeSession, getSession, deleteSession } from "../../../redis/session/redis-session";


export class Service {

    private readonly repo: Repository;

    constructor(repo: Repository) {
        this.repo = repo;
    }



    private async createSession(userId: string) {
        const token = await generateSessionToken();
        const hashToken = await hashSessionToken(token);
        const expireAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);


        await this.repo.createSession(userId, hashToken, expireAt);
        await storeSession(hashToken, userId, expireAt);


        return token;
    }





    public async signup(data: signUpInput) {
        const parsed = registerSchema.safeParse(data);

        if (!parsed.success) {
            throw new AppError(
                ErrorCode.VALIDATION_ERROR,
                fromZodError(parsed.error).message
            );
        }

        try {
            const existingEmail = await this.repo.findUserByEmail(
                parsed.data.email
            );

            if (existingEmail) {
                throw new AppError(
                    ErrorCode.CONFLICT,
                    "Email already exists"
                );
            }

            const existingUsername = await this.repo.findUserByUsername(
                parsed.data.username
            );

            if (existingUsername) {
                throw new AppError(
                    ErrorCode.CONFLICT,
                    "Username already exists"
                );
            }

            const hashPassword = await bcrypt.hash(
                parsed.data.password,
                10
            );
            const account = await this.repo.createUser({
                ...parsed.data,
                password: hashPassword
            });

            const token = await this.createSession(account.id);

            return {
                user: {
                    id: account.id,
                    username: account.username,
                    email: account.email
                },
                token
            };

        } catch (error) {
            console.error("Signup failed:", error);
            throw error;
        }
    }


    public async signin(data: signInInput) {
        const parsed = loginSchema.safeParse(data);

        if (!parsed.success) {
            const message = fromZodError(parsed.error).message;
            throw new AppError(ErrorCode.VALIDATION_ERROR, message);
        }


        const user = await this.repo.signin(data.email);

        if (!user || !user.id) {
            throw new AppError(ErrorCode.NOT_FOUND, "Account Not Found");
        }

        const hashedPassword = await bcrypt.compare(data.password, user.password);

        if (!hashedPassword) {
            throw new AppError(
                ErrorCode.UNAUTHORIZED,
                "Invalid credentials"
            );
        }



        const token = await this.createSession(user.id);

        return {
            user: {
                id: user.id,
                email: user.email
            },
            token
        };
    }



    public async verifySession(token: string) {

        if (!token) {
            throw new AppError(
                ErrorCode.UNAUTHORIZED,
                "Authentication required"
            );
        }

        const hashToken = await hashSessionToken(token);

        let redisUserId: string | null = null;

        try {
            redisUserId = await getSession(hashToken);
            console.log("cache Hit");
        } catch (error) {
            console.error("Redis unavailable:", error);
        }

        const session = await this.repo.findValidSession(
            hashToken
        );

        if (!session) {

            await deleteSession(hashToken).catch(() => { });

            throw new AppError(
                ErrorCode.UNAUTHORIZED,
                "Invalid or expired session"
            );
        }

        if (
            redisUserId &&
            redisUserId !== session.userId
        ) {
            throw new AppError(
                ErrorCode.UNAUTHORIZED,
                "Invalid session"
            );
        }

        if (!session.user.isActive) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "Your account is inactive"
            );
        }

        if (!redisUserId) {

            try {
                await storeSession(
                    hashToken,
                    session.userId,
                    session.expiresAt
                );
            } catch (error) {
                console.error("Redis restoration failed:", error);
            }
        }

        return {
            id: session.user.id,
            username: session.user.username,
            email: session.user.email
        };
    }

    public async logout(token: string) {

        const hashToken = await hashSessionToken(token);


        await this.repo.deleteSession(hashToken);

        await deleteSession(hashToken);

        return {
            message: "Logged out successfully"
        };
    }

}