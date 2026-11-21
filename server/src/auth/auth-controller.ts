import type {
    Request,
    Response,
    NextFunction
} from "express";

import { Service } from "./auth-service";
import { COOKIE_NAME, cookieOptions } from "../cookie/cookie";

export class AuthController {

    private readonly service: Service;

    constructor(service: Service) {
        this.service = service;
    }

    async signup(req: Request, res: Response, next: NextFunction) {

        try {

            const result = await this.service.signup(req.body);

            if (!result) {
                throw new Error("Signup failed to return a result");
            }

            res.cookie(
                COOKIE_NAME,
                result.token,
                cookieOptions
            );

            return res.status(201).json({
                success: true,
                message: "Account created successfully",
                data: {
                    user: result.user,
                    token: result.token
                }
            });

        } catch (error) {
            return next(error);
        }
    };

    public async signin(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const result = await this.service.signin(req.body);

            if (!result) {
                throw new Error("Signin failed to return a result");
            }

            res.cookie(
                COOKIE_NAME,
                result.token,
                cookieOptions
            );

            return res.status(200).json({
                success: true,
                message: "Login successful",
                data: {
                    user: result.user,
                    token: result.token
                }
            });

        } catch (error) {
            return next(error);
        }
    };

    public async logout(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            const token = req.cookies?.[COOKIE_NAME];

            if (token) {
                await this.service.logout(token);
            }

            res.clearCookie(COOKIE_NAME, {
                httpOnly: true,
                secure: cookieOptions.secure,
                sameSite: cookieOptions.sameSite,
                path: cookieOptions.path
            });

            return res.status(200).json({
                success: true,
                message: "Logged out successfully"
            });

        } catch (error) {
            return next(error);
        }
    };


    public async me(
        req: Request,
        res: Response,
        next: NextFunction
    ) {

        try {

            return res.status(200).json({
                success: true,
                message: "User fetched successfully",
                data: {
                    user: req.user
                }
            });

        } catch (error) {
            return next(error);
        }
    };
}
