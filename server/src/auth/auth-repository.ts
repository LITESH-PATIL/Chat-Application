import type { PrismaClient } from "../../../db/generated/prisma/client";
import type { signInInput, signUpInput } from "./auth-types";

export class Repository {
    private readonly client: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.client = prisma;
    }


    public async createUser(data: signUpInput) {
        return await this.client.user.create({
            data: {
                username: data.username,
                email: data.email,
                password: data.password
            },
            select: {
                id: true,
                username: true,
                email: true
            }
        })
    }

    async findUserByUsername(username: string) {
        return this.client.user.findUnique({
            where: {
                username
            }
        });
    }
    async findUserByEmail(email: string) {
        return this.client.user.findUnique({
            where: {
                email
            }
        });
    }

    public async createSession(userId: string, hashToken: string, expireAt: Date) {
        return await this.client.session.create({
            data: {
                userId: userId,
                hashToken: hashToken,
                expiresAt: expireAt
            },
            select: {
                id: true,
            }
        })
    }


    public async findValidSession(hashToken: string) {
        return await this.client.session.findFirst({
            where: {
                hashToken,
                expiresAt: {
                    gt: new Date()
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                        isActive: true
                    }
                }
            }
        });
    }

    public async deleteSession(hashToken: string) {
        return await this.client.session.deleteMany({
            where: {
                hashToken
            }
        });
    }


    public async signin(email: string) {
        return this.client.user.findUnique({
            where: {
                email: email
            },
            select: {
                id: true,
                email: true,
                password: true
            }
        })
    }

}