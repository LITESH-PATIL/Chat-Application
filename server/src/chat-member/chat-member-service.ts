
import { Repository } from "./chat-member-repository";
import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";

export class Service {
    constructor(
        private readonly repository: Repository
    ) { }

    private getGroup = async (chatId: string) => {
        const chat = await this.repository.findChat(chatId);

        if (!chat) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Chat not found"
            );
        }

        if (chat.type !== "GROUP") {
            throw new AppError(
                ErrorCode.VALIDATION_ERROR,
                "Member management is only available for group chats"
            );
        }

        return chat;
    };

    private getActiveActor = async (
        chatId: string,
        userId: string
    ) => {
        const membership =
            await this.repository.findActiveMembership(
                chatId,
                userId
            );

        if (!membership) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "You are not an active member of this group"
            );
        }

        return membership;
    };

    private requireAdmin = (role: string) => {
        if (role !== "OWNER" && role !== "ADMIN") {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "Only OWNER or ADMIN can perform this action"
            );
        }
    };

    public addMember = async (
        chatId: string,
        actorId: string,
        userId: string
    ) => {
        await this.getGroup(chatId);

        const actor = await this.getActiveActor(
            chatId,
            actorId
        );

        this.requireAdmin(actor.role);

        const user = await this.repository.findUser(userId);

        if (!user) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "User not found"
            );
        }

        const existing =
            await this.repository.findMembership(
                chatId,
                userId
            );

        if (existing && existing.leftAt === null) {
            throw new AppError(
                ErrorCode.CONFLICT,
                "User is already a member of this group"
            );
        }

        return this.repository.addMember(
            chatId,
            userId
        );
    };

    public getMembers = async (
        chatId: string,
        actorId: string
    ) => {
        await this.getGroup(chatId);

        await this.getActiveActor(chatId, actorId);

        return this.repository.findMembers(chatId);
    };

    public removeMember = async (
        chatId: string,
        actorId: string,
        userId: string
    ) => {
        await this.getGroup(chatId);

        const actor = await this.getActiveActor(
            chatId,
            actorId
        );

        this.requireAdmin(actor.role);

        const target =
            await this.repository.findActiveMembership(
                chatId,
                userId
            );

        if (!target) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Member not found"
            );
        }

        if (target.role === "OWNER") {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "The group OWNER cannot be removed"
            );
        }

        if (
            actor.role === "ADMIN" &&
            target.role !== "MEMBER"
        ) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "ADMIN cannot remove another ADMIN"
            );
        }

        return this.repository.removeMember(
            chatId,
            userId
        );
    };

    public leaveGroup = async (
        chatId: string,
        userId: string
    ) => {
        await this.getGroup(chatId);

        const member = await this.getActiveActor(
            chatId,
            userId
        );

        if (member.role === "OWNER") {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "OWNER cannot leave the group. Transfer ownership first"
            );
        }

        return this.repository.removeMember(
            chatId,
            userId
        );
    };

    public updateMemberRole = async (
        chatId: string,
        actorId: string,
        userId: string,
        role: "ADMIN" | "MEMBER"
    ) => {
        await this.getGroup(chatId);

        const actor = await this.getActiveActor(
            chatId,
            actorId
        );

        if (actor.role !== "OWNER") {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "Only OWNER can update member roles"
            );
        }

        const target =
            await this.repository.findActiveMembership(
                chatId,
                userId
            );

        if (!target) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "Member not found"
            );
        }

        if (target.role === "OWNER") {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "OWNER role cannot be changed"
            );
        }

        if (target.role === role) {
            throw new AppError(
                ErrorCode.CONFLICT,
                `User already has ${role} role`
            );
        }

        return this.repository.updateMemberRole(
            chatId,
            userId,
            role
        );
    };
}
