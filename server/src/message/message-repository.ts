
import { prisma } from "../../../db/lib/client";

type PrismaInstance = typeof prisma;

export class Repository {
    constructor(private readonly prisma: PrismaInstance) { }

    async findChat(chatId: string) {
        return this.prisma.chat.findUnique({
            where: {
                id: chatId
            },
            select: {
                id: true,
                type: true
            }
        });
    }

    async findActiveMembership(
        chatId: string,
        userId: string
    ) {
        return this.prisma.chatMember.findFirst({
            where: {
                chatId,
                userId,
                leftAt: null
            }
        });
    }

    async createMessage(
        chatId: string,
        senderId: string,
        content: string
    ) {
        const [message] = await this.prisma.$transaction([
            this.prisma.message.create({
                data: {
                    chatId,
                    senderId,
                    content
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            username: true
                        }
                    }
                }
            }),

            this.prisma.chat.update({
                where: {
                    id: chatId
                },
                data: {
                    lastMessageAt: new Date()
                }
            })
        ]);

        return message;
    }

    async findCursorMessage(
        chatId: string,
        cursor: string
    ) {
        return this.prisma.message.findFirst({
            where: {
                id: cursor,
                chatId,
                deletedAt: null
            },
            select: {
                id: true
            }
        });
    }

    async findMessages(
        chatId: string,
        limit: number,
        cursor?: string
    ) {
        return this.prisma.message.findMany({
            where: {
                chatId,
                deletedAt: null
            },
            take: limit + 1,
            ...(cursor && {
                cursor: {
                    id: cursor
                },
                skip: 1
            }),
            orderBy: [
                {
                    createdAt: "desc"
                },
                {
                    id: "desc"
                }
            ],
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
    }

    async findMessage(messageId: string) {
        return this.prisma.message.findUnique({
            where: {
                id: messageId
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
    }

    async updateMessage(
        messageId: string,
        content: string
    ) {
        return this.prisma.message.update({
            where: {
                id: messageId
            },
            data: {
                content
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
    }

    async deleteMessage(messageId: string) {
        return this.prisma.message.update({
            where: {
                id: messageId
            },
            data: {
                deletedAt: new Date()
            }
        });
    }
}
