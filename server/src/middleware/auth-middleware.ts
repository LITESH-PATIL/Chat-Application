
import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "../auth/auth-service";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                username: string;
                email: string;
            };
        }
    }
}

export const authMiddleware = (service: Service) => {

    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {


            const token = req.cookies?.sessionToken;

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }


            const user = await service.verifySession(token);

            req.user = user;

            return next();

        } catch (error) {

            return next(error);

        }
    };
};
