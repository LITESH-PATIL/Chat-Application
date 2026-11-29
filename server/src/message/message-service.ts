
import { Repository } from "./message-repository";

class AppError extends Error {
    public statusCode: number;
    public code: string;

    constructor(
        message: string,
        statusCode: number,
        code: string
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = "AppError";
    }
}

export class Service {
    constructor(
        private readonly repository: Repository
    ) { }

    private async checkChatAccess(
        chatId: string,
        userId: string
    ) {
        const chat = await this.repository.findChat(chatId);

        if (!chat) {
            throw new AppError(
                "Chat not found",
                404,
                "CHAT_NOT_FOUND"
            );
        }

        const membership =
            await this.repository.findActiveMembership(
                chatId,
                userId
            );

        if (!membership) {
            throw new AppError(
                "You are not an active member of this chat",
                403,
                "FORBIDDEN"
            );
        }

        return chat;
    }

    private async getOwnedMessage(
        messageId: string,
        userId: string
    ) {
        const message =
            await this.repository.findMessage(messageId);

        if (!message) {
            throw new AppError(
                "Message not found",
                404,
                "MESSAGE_NOT_FOUND"
            );
        }

        if (message.deletedAt !== null) {
            throw new AppError(
                "Message has already been deleted",
                404,
                "MESSAGE_NOT_FOUND"
            );
        }

        if (message.senderId !== userId) {
            throw new AppError(
                "You cannot modify another user's message",
                403,
                "FORBIDDEN"
            );
        }

        await this.checkChatAccess(
            message.chatId,
            userId
        );

        return message;
    }

    async sendMessage(
        chatId: string,
        senderId: string,
        content: string
    ) {
        await this.checkChatAccess(
            chatId,
            senderId
        );

        return this.repository.createMessage(
            chatId,
            senderId,
            content
        );
    }

    async getMessages(
        chatId: string,
        userId: string,
        limit: number,
        cursor?: string
    ) {
        await this.checkChatAccess(
            chatId,
            userId
        );

        if (cursor) {
            const cursorMessage =
                await this.repository.findCursorMessage(
                    chatId,
                    cursor
                );

            if (!cursorMessage) {
                throw new AppError(
                    "Invalid message cursor",
                    400,
                    "INVALID_CURSOR"
                );
            }
        }

        const messages =
            await this.repository.findMessages(
                chatId,
                limit,
                cursor
            );

        const hasMore = messages.length > limit;

        const result = messages.slice(0, limit);

        const nextCursor = hasMore
            ? result[result.length - 1]?.id ?? null
            : null;

        return {
            messages: result.reverse(),
            pagination: {
                limit,
                hasMore,
                nextCursor
            }
        };
    }

    async updateMessage(
        messageId: string,
        userId: string,
        content: string
    ) {
        await this.getOwnedMessage(
            messageId,
            userId
        );

        return this.repository.updateMessage(
            messageId,
            content
        );
    }

    async deleteMessage(
        messageId: string,
        userId: string
    ) {
        await this.getOwnedMessage(
            messageId,
            userId
        );

        await this.repository.deleteMessage(
            messageId
        );

        return {
            messageId
        };
    }
}

export { AppError };
