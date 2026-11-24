
import { PrismaClient } from "../../../db/generated/prisma/client";

export class Repository {
    private readonly client: PrismaClient;

    constructor(client: PrismaClient) {
        this.client = client;
    }

    async findUserById(userId: string) {
        return this.client.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                isActive: true
            }
        });
    }

    async findUsersByIds(userIds: string[]) {
        return this.client.user.findMany({
            where: {
                id: { in: userIds }
            },
            select: {
                id: true,
                username: true,
                isActive: true
            }
        });
    }

    async findAcceptedFriendship(userOneId: string, userTwoId: string) {
        return this.client.friendRequest.findFirst({
            where: {
                status: "ACCEPTED",
                OR: [
                    {
                        senderId: userOneId,
                        receiverId: userTwoId
                    },
                    {
                        senderId: userTwoId,
                        receiverId: userOneId
                    }
                ]
            }
        });
    }

    async findDirectChat(userOneId: string, userTwoId: string) {
        return this.client.directChat.findUnique({
            where: {
                userOneId_userTwoId: {
                    userOneId,
                    userTwoId
                }
            },
            include: {
                chat: {
                    include: {
                        members: {
                            where: { leftAt: null },
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        username: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    async createDirectChat(
        createdById: string,
        userOneId: string,
        userTwoId: string
    ) {
        return this.client.chat.create({
            data: {
                type: "DIRECT",
                createdById,

                members: {
                    create: [
                        {
                            userId: userOneId,
                            role: "MEMBER"
                        },
                        {
                            userId: userTwoId,
                            role: "MEMBER"
                        }
                    ]
                },

                directChat: {
                    create: {
                        userOneId,
                        userTwoId
                    }
                }
            },
            include: {
                directChat: true,
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true
                            }
                        }
                    }
                }
            }
        });
    }

    async createGroupChat(
        createdById: string,
        name: string,
        memberIds: string[]
    ) {
        const uniqueMemberIds = [
            ...new Set([createdById, ...memberIds])
        ];

        return this.client.chat.create({
            data: {
                type: "GROUP",
                name,
                createdById,

                members: {
                    create: uniqueMemberIds.map((userId) => ({
                        userId,
                        role: userId === createdById
                            ? "OWNER"
                            : "MEMBER"
                    }))
                }
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true
                            }
                        }
                    }
                }
            }
        });
    }

    async getUserChats(
        userId: string,
        limit: number,
        cursor?: string
    ) {
        return this.client.chat.findMany({
            where: {
                members: {
                    some: {
                        userId,
                        leftAt: null
                    }
                }
            },
            take: limit,
            ...(cursor && {
                cursor: { id: cursor },
                skip: 1
            }),
            orderBy: [
                { lastMessageAt: "desc" },
                { createdAt: "desc" }
            ],
            include: {
                members: {
                    where: { leftAt: null },
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true
                            }
                        }
                    }
                },
                messages: {
                    take: 1,
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });
    }

    async getChatDetails(chatId: string, userId: string) {
        return this.client.chat.findFirst({
            where: {
                id: chatId,
                members: {
                    some: {
                        userId,
                        leftAt: null
                    }
                }
            },
            include: {
                members: {
                    where: { leftAt: null },
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true
                            }
                        }
                    }
                },
                directChat: true,
                messages: {
                    take: 1,
                    orderBy: {
                        createdAt: "desc"
                    }
                }
            }
        });
    }

    async updateGroupName(chatId: string, name: string) {
        return this.client.chat.update({
            where: { id: chatId },
            data: { name }
        });
    }
}
