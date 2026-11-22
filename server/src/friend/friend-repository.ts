
import { PrismaClient } from "../../../db/generated/prisma/client";
import type { FriendRequestStatus } from "../../../db/generated/prisma/client";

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

    async findRequestByPairKey(userPairKey: string) {
        return this.client.friendRequest.findUnique({
            where: { userPairKey }
        });
    }

    async createRequest(
        senderId: string,
        receiverId: string,
        userPairKey: string
    ) {
        return this.client.friendRequest.create({
            data: {
                senderId,
                receiverId,
                userPairKey,
                status: "PENDING"
            }
        });
    }

    async updateRequestStatus(
        requestId: string,
        status: FriendRequestStatus
    ) {
        return this.client.friendRequest.update({
            where: { id: requestId },
            data: { status }
        });
    }

    async findRequestById(requestId: string) {
        return this.client.friendRequest.findUnique({
            where: { id: requestId }
        });
    }

    async getIncomingRequests(userId: string, limit: number) {
        return this.client.friendRequest.findMany({
            where: {
                receiverId: userId,
                status: "PENDING"
            },
            take: limit,
            orderBy: { createdAt: "desc" },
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

    async getOutgoingRequests(userId: string, limit: number) {
        return this.client.friendRequest.findMany({
            where: {
                senderId: userId,
                status: "PENDING"
            },
            take: limit,
            orderBy: { createdAt: "desc" },
            include: {
                receiver: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
    }

    async getFriends(userId: string) {
        return this.client.friendRequest.findMany({
            where: {
                status: "ACCEPTED",
                OR: [
                    { senderId: userId },
                    { receiverId: userId }
                ]
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        username: true
                    }
                },
                receiver: {
                    select: {
                        id: true,
                        username: true
                    }
                }
            }
        });
    }


    async updateRequest(
        requestId: string,
        data: {
            senderId: string;
            receiverId: string;
            status: FriendRequestStatus;
        }
    ) {
        return this.client.friendRequest.update({
            where: { id: requestId },
            data
        });
    }

}
