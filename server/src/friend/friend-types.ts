
import type { FriendRequestStatus } from "../../../db/generated/prisma/client";

export interface SendFriendRequestInput {
    senderId: string;
    receiverId: string;
}

export interface FriendRequestActionInput {
    requestId: string;
    userId: string;
}

export interface FriendRequestListQuery {
    limit: number;
    cursor?: string;
}

export interface FriendRequestResponse {
    id: string;
    senderId: string;
    receiverId: string;
    status: FriendRequestStatus;
    createdAt: Date;
    updatedAt: Date;
}
