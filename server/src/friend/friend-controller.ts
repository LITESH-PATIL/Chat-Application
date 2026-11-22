
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "./friend-service";

export class Controller {
    private readonly service: Service;

    constructor(service: Service) {
        this.service = service;
    }

    // Send friend request
    public sendRequest = async (
        req: Request<{ userId: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const senderId = req.user.id;
            const receiverId = req.params.userId;

            const result = await this.service.sendRequest(
                senderId,
                receiverId
            );

            res.status(201).json({
                success: true,
                message: "Friend request processed successfully",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Accept friend request
    public acceptRequest = async (
        req: Request<{ requestId: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.acceptRequest(
                req.params.requestId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Friend request accepted",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Reject friend request
    public rejectRequest = async (
        req: Request<{ requestId: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.rejectRequest(
                req.params.requestId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Friend request rejected",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Cancel friend request
    public cancelRequest = async (
        req: Request<{ requestId: string }>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.cancelRequest(
                req.params.requestId,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: "Friend request cancelled",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Get incoming friend requests
    public getIncomingRequests = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const limit = Number(req.query.limit) || 20;

            const result = await this.service.getIncomingRequests(
                req.user.id,
                limit
            );

            res.status(200).json({
                success: true,
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Get outgoing friend requests
    public getOutgoingRequests = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const limit = Number(req.query.limit) || 20;

            const result = await this.service.getOutgoingRequests(
                req.user.id,
                limit
            );

            res.status(200).json({
                success: true,
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    // Get friends
    public getFriends = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.getFriends(
                req.user.id
            );

            res.status(200).json({
                success: true,
                data: result
            });
        } catch (error) {
            next(error);
        }
    };
}
