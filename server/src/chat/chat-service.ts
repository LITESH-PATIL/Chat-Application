import { Repository } from "./chat-repository";
import { AppError } from "../error/app-error";
import { ErrorCode } from "../error/error-code";

export class Service {
    constructor(private readonly repository: Repository) { }

    async createDirectChat(createdById: string, receiverId: string) {
        console.log("SERVICE: Started");

        if (createdById === receiverId) {
            throw new AppError(
                ErrorCode.VALIDATION_ERROR,
                "You cannot chat with yourself"
            );
        }

        console.log("SERVICE: Checking receiver");

        const receiver = await this.repository.findUserById(receiverId);

        console.log("SERVICE: Receiver checked");

        if (!receiver || !receiver.isActive) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                "User not found or inactive"
            );
        }

        console.log("SERVICE: Checking friendship");

        const friendship = await this.repository.findAcceptedFriendship(
            createdById,
            receiverId
        );

        console.log("SERVICE: Friendship checked");

        if (!friendship) {
            throw new AppError(
                ErrorCode.FORBIDDEN,
                "You can only chat with accepted friends"
            );
        }

        const userOneId =
            createdById < receiverId ? createdById : receiverId;

        const userTwoId =
            createdById < receiverId ? receiverId : createdById;

        console.log("SERVICE: Checking existing chat");

        const existingChat = await this.repository.findDirectChat(
            userOneId,
            userTwoId
        );

        console.log("SERVICE: Existing chat checked");

        if (existingChat) {
            return { created: false, chat: existingChat.chat };
        }

        console.log("SERVICE: Creating direct chat");

        const chat = await this.repository.createDirectChat(
            createdById,
            userOneId,
            userTwoId
        );

        console.log("SERVICE: Direct chat created");

        return { created: true, chat };
    }
    async createGroupChat(
        createdById: string,
        name: string,
        memberIds: string[]
    ) {
        const creator = await this.repository.findUserById(createdById);

        if (!creator || !creator.isActive) {
            throw new AppError(ErrorCode.NOT_FOUND, "Creator not found");
        }

        if (memberIds.includes(createdById)) {
            throw new AppError(ErrorCode.VALIDATION_ERROR, "Creator should not be in memberIds");
        }

        const users = await this.repository.findUsersByIds(memberIds);

        if (users.length !== memberIds.length) {
            throw new AppError(ErrorCode.NOT_FOUND, "Some users do not exist");
        }

        if (users.some((user) => !user.isActive)) {
            throw new AppError(ErrorCode.VALIDATION_ERROR, "Some users are inactive");
        }

        return this.repository.createGroupChat(createdById, name, memberIds);
    }

    async getUserChats(userId: string, limit: number, cursor?: string) {
        return this.repository.getUserChats(userId, limit, cursor);
    }

    async getChatDetails(chatId: string, userId: string) {
        const chat = await this.repository.getChatDetails(chatId, userId);

        if (!chat) {
            throw new AppError(ErrorCode.NOT_FOUND, "Chat not found");
        }

        return chat;
    }

    async updateGroupName(chatId: string, userId: string, name: string) {
        const chat = await this.repository.getChatDetails(chatId, userId);

        if (!chat) {
            throw new AppError(ErrorCode.NOT_FOUND, "Chat not found");
        }

        if (chat.type !== "GROUP") {
            throw new AppError(ErrorCode.VALIDATION_ERROR, "This is not a group chat");
        }

        const member = chat.members.find((item) => item.userId === userId);

        if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
            throw new AppError(ErrorCode.FORBIDDEN, "You cannot update this group");
        }

        return this.repository.updateGroupName(chatId, name);
    }
}