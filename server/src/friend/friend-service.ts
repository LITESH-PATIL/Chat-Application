
import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";
import { Repository } from "./friend-repository";

export class Service {
    private readonly repo: Repository;

    constructor(repo: Repository) {
        this.repo = repo;
    }

    public async sendRequest(senderId: string, receiverId: string) {

        if (senderId === receiverId) {
            throw new AppError(
                ErrorCode.VALIDATION_ERROR,
                "You cannot send a friend request to yourself"
            );
        }

        const receiver = await this.repo.findUserById(receiverId);

        if (!receiver) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "User not found"
            );
        }

        if (!receiver.isActive) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "User account is inactive"
            );
        }

        const userPairKey = [senderId, receiverId].sort().join("_");

        const existingRequest =
            await this.repo.findRequestByPairKey(userPairKey);

        if (existingRequest) {

            if (existingRequest.status === "ACCEPTED") {
                throw new AppError(
                    ErrorCode.CONFLICT,
                    "You are already friends"
                );
            }

            if (existingRequest.status === "PENDING") {
                if (
                    existingRequest.senderId === receiverId &&
                    existingRequest.receiverId === senderId
                ) {
                    return this.repo.updateRequestStatus(
                        existingRequest.id,
                        "ACCEPTED"
                    );
                }

                throw new AppError(
                    ErrorCode.CONFLICT,
                    "Friend request already sent"
                );
            }

            return this.repo.updateRequest(
                existingRequest.id,
                {
                    senderId,
                    receiverId,
                    status: "PENDING"
                }
            );
        }

        return this.repo.createRequest(
            senderId,
            receiverId,
            userPairKey
        );
    }

    public async acceptRequest(requestId: string, userId: string) {

        const request = await this.repo.findRequestById(requestId);

        if (!request) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Friend request not found"
            );
        }

        if (request.receiverId !== userId) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "You cannot accept this request"
            );
        }

        if (request.status !== "PENDING") {
            throw new AppError(
                ErrorCode.CONFLICT,
                "Friend request is not pending"
            );
        }

        return this.repo.updateRequestStatus(
            requestId,
            "ACCEPTED"
        );
    }

    public async rejectRequest(requestId: string, userId: string) {

        const request = await this.repo.findRequestById(requestId);

        if (!request) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Friend request not found"
            );
        }

        if (request.receiverId !== userId) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "You cannot reject this request"
            );
        }

        if (request.status !== "PENDING") {
            throw new AppError(
                ErrorCode.CONFLICT,
                "Friend request is not pending"
            );
        }

        return this.repo.updateRequestStatus(
            requestId,
            "REJECTED"
        );
    }

    public async cancelRequest(requestId: string, userId: string) {

        const request = await this.repo.findRequestById(requestId);

        if (!request) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Friend request not found"
            );
        }

        if (request.senderId !== userId) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "You cannot cancel this request"
            );
        }

        if (request.status !== "PENDING") {
            throw new AppError(
                ErrorCode.CONFLICT,
                "Friend request is not pending"
            );
        }

        return this.repo.updateRequestStatus(
            requestId,
            "CANCELLED"
        );
    }


    public async getIncomingRequests(userId: string, limit: number) {
        return this.repo.getIncomingRequests(userId, limit);
    }

    public async getOutgoingRequests(userId: string, limit: number) {
        return this.repo.getOutgoingRequests(userId, limit);
    }

    public async getFriends(userId: string) {
        return this.repo.getFriends(userId);
    }
}
