import type { PrismaClient } from "../../../db/generated/prisma/client";
import type { signInInput, signUpInput } from "./auth-types";

export class Repository {
    private readonly client: PrismaClient;

    constructor(prisma: PrismaClient) {
        this.client = prisma;
    }


    public async createUser(data: signUpInput) {
        await this.client.user.create({
            data: {
                username: data.username,
                email: data.email,
                password: data.password
            },
            select: {
                id: true,
                email: true
            }
        })
    }







}