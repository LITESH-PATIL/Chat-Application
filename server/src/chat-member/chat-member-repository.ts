
import type { prisma as prismaClient } from "../../../db/lib/client";

type PrismaInstance = typeof prismaClient;

export class Repository {
    constructor(private readonly prisma: PrismaInstance) { }

    public findChat = async (chatId: string) => {
        return this.prisma.chat.findUnique({
            where: {
                id: chatId
            }
        });
    };

    public findUser = async (userId: string) => {
        return this.prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                username: true,
                email: true
            }
        });
    };

    public findMembership = async (
        chatId: string,
        userId: string
    ) => {
        return this.prisma.chatMember.findUnique({
            where: {
                chatId_userId: {
                    chatId,
                    userId
                }
            }
        });
    };

    public findActiveMembership = async (
        chatId: string,
        userId: string
    ) => {
        return this.prisma.chatMember.findFirst({
            where: {
                chatId,
                userId,
                leftAt: null
            }
        });
    };

    public findMembers = async (chatId: string) => {
        return this.prisma.chatMember.findMany({
            where: {
                chatId,
                leftAt: null
            },
            select: {
                id: true,
                userId: true,
                role: true,
                joinedAt: true,
                user: {
                    select: {
                        id: true,
                        username: true,
                        email: true
                    }
                }
            },
            orderBy: {
                joinedAt: "asc"
            }
        });
    };

    public addMember = async (
        chatId: string,
        userId: string
    ) => {
        return this.prisma.chatMember.upsert({
            where: {
                chatId_userId: {
                    chatId,
                    userId
                }
            },
            create: {
                chatId,
                userId,
                role: "MEMBER"
            },
            update: {
                role: "MEMBER",
                joinedAt: new Date(),
                leftAt: null
            }
        });
    };

    public removeMember = async (
        chatId: string,
        userId: string
    ) => {
        return this.prisma.chatMember.update({
            where: {
                chatId_userId: {
                    chatId,
                    userId
                }
            },
            data: {
                leftAt: new Date()
            }
        });
    };

    public updateMemberRole = async (
        chatId: string,
        userId: string,
        role: "ADMIN" | "MEMBER"
    ) => {
        return this.prisma.chatMember.update({
            where: {
                chatId_userId: {
                    chatId,
                    userId
                }
            },
            data: {
                role
            }
        });
    };
}
