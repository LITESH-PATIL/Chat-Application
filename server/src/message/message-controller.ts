
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "./message-service";

import {
    sendMessageSchema,
    updateMessageSchema,
    getMessagesQuerySchema
} from "./message-validation";

export class Controller {
    constructor(
        private readonly service: Service
    ) { }

    async sendMessage(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { content } = sendMessageSchema.parse(
                req.body
            );

            const message = await this.service.sendMessage(
                String(req.params.chatId),
                req.user.id,
                content
            );

            res.status(201).json({
                success: true,
                message: "Message sent successfully",
                data: message
            });
        } catch (error) {
            next(error);
        }
    }

    async getMessages(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { limit, cursor } =
                getMessagesQuerySchema.parse(req.query);

            const result = await this.service.getMessages(
                String(req.params.chatId),
                req.user.id,
                limit,
                cursor
            );

            res.status(200).json({
                success: true,
                message: "Messages retrieved successfully",
                data: result.messages,
                pagination: result.pagination
            });
        } catch (error) {
            next(error);
        }
    }

    async updateMessage(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const { content } = updateMessageSchema.parse(
                req.body
            );

            const message =
                await this.service.updateMessage(
                    String(req.params.messageId),
                    req.user.id,
                    content
                );

            res.status(200).json({
                success: true,
                message: "Message updated successfully",
                data: message
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteMessage(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            await this.service.deleteMessage(
                String(req.params.messageId),
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Message deleted successfully"
            });
        } catch (error) {
            next(error);
        }
    }
}
