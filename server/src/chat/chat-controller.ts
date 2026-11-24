
import type { Request, Response, NextFunction } from "express";
import { Service } from "./chat-service";

export class Controller {
    private readonly service: Service;

    constructor(service: Service) {
        this.service = service;
    }

    public createDirectChat = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const userId = req.user.id;
            const receiverId = req.params.userId;

            if (typeof receiverId !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Receiver ID is required"
                });
                return;
            }

            const result = await this.service.createDirectChat(
                userId,
                receiverId
            );

            res.status(result.created ? 201 : 200).json({
                success: true,
                message: result.created
                    ? "Direct chat created successfully"
                    : "Existing direct chat retrieved successfully",
                data: result.chat
            });
        } catch (error) {
            next(error);
        }
    };

    public createGroupChat = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const { name, memberIds } = req.body;

            const chat = await this.service.createGroupChat(
                req.user.id,
                name,
                memberIds
            );

            res.status(201).json({
                success: true,
                message: "Group chat created successfully",
                data: chat
            });
        } catch (error) {
            next(error);
        }
    };

    public getUserChats = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const limit = Number(req.query.limit ?? 20);

            const cursor =
                typeof req.query.cursor === "string"
                    ? req.query.cursor
                    : undefined;

            const chats = await this.service.getUserChats(
                req.user.id,
                limit,
                cursor
            );

            res.status(200).json({
                success: true,
                message: "Chats retrieved successfully",
                data: chats
            });
        } catch (error) {
            next(error);
        }
    };
    public getChatDetails = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const chatId = req.params.chatId;

            if (typeof chatId !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Chat ID is required"
                });
                return;
            }

            const chat = await this.service.getChatDetails(
                chatId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Chat details retrieved successfully",
                data: chat
            });
        } catch (error) {
            next(error);
        }
    };

    public updateGroupName = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            const chatId = req.params.chatId;

            if (typeof chatId !== "string") {
                res.status(400).json({
                    success: false,
                    message: "Chat ID is required"
                });
                return;
            }

            const chat = await this.service.updateGroupName(
                chatId,
                req.user.id,
                req.body.name
            );

            res.status(200).json({
                success: true,
                message: "Group name updated successfully",
                data: chat
            });
        } catch (error) {
            next(error);
        }
    };
}
