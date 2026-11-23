
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "./friend-service";

export class Controller {
    constructor(private readonly service: Service) { }

    public sendRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.sendRequest(
                req.user.id,
                String(req.params.userId)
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

    public acceptRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.acceptRequest(
                String(req.params.requestId),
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

    public rejectRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.rejectRequest(
                String(req.params.requestId),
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

    public cancelRequest = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.cancelRequest(
                String(req.params.requestId),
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

    public getFriends = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const result = await this.service.getFriends(req.user.id);

            res.status(200).json({
                success: true,
                data: result
            });
        } catch (error) {
            next(error);
        }
    };
}
