
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "./chat-member-service";

const requireParam = (value: string | string[] | undefined): string => {
    if (typeof value !== "string") {
        throw new Error("Missing or invalid route parameter");
    }

    return value;
};

export class Controller {
    constructor(
        private readonly service: Service
    ) { }

    public addMember = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const chatId = requireParam(req.params.chatId);
            const { userId } = req.body;

            const member = await this.service.addMember(
                chatId,
                req.user.id,
                userId
            );

            res.status(201).json({
                success: true,
                message: "Member added successfully",
                data: member
            });
        } catch (error) {
            next(error);
        }
    };

    public getMembers = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const chatId = requireParam(req.params.chatId);

            const members = await this.service.getMembers(
                chatId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Members retrieved successfully",
                data: members
            });
        } catch (error) {
            next(error);
        }
    };

    public removeMember = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const chatId = requireParam(req.params.chatId);
            const userId = requireParam(req.params.userId);

            await this.service.removeMember(
                chatId,
                req.user.id,
                userId
            );

            res.status(200).json({
                success: true,
                message: "Member removed successfully"
            });
        } catch (error) {
            next(error);
        }
    };

    public leaveGroup = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const chatId = requireParam(req.params.chatId);

            await this.service.leaveGroup(
                chatId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "You left the group successfully"
            });
        } catch (error) {
            next(error);
        }
    };

    public updateMemberRole = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const chatId = requireParam(req.params.chatId);
            const userId = requireParam(req.params.userId);
            const { role } = req.body;

            const member =
                await this.service.updateMemberRole(
                    chatId,
                    req.user.id,
                    userId,
                    role
                );

            res.status(200).json({
                success: true,
                message: "Member role updated successfully",
                data: member
            });
        } catch (error) {
            next(error);
        }
    };
}
