
import {
    Router,
    type Request,
    type Response,
    type NextFunction
} from "express";

import { z } from "zod";

import { controller } from "./chat-dependencies";

import {
    createDirectChatSchema,
    createGroupChatSchema,
    chatIdSchema,
    chatListQuerySchema,
    updateGroupChatSchema
} from "./chat-validation";

import { authenticate } from "../auth/auth-dependencies";

const router = Router();

function validate(
    schema: z.ZodType,
    source: "params" | "body" | "query"
) {
    return function (
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: result.error.issues
            });
        }

        next();
    };
}

function validateGroupUpdate(
    req: Request,
    res: Response,
    next: NextFunction
) {
    const result = updateGroupChatSchema.safeParse({
        ...req.params,
        ...req.body
    });

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: result.error.issues
        });
    }

    next();
}

router.post(
    "/direct/:userId",
    authenticate,
    validate(createDirectChatSchema, "params"),
    controller.createDirectChat
);

router.post(
    "/group",
    authenticate,
    validate(createGroupChatSchema, "body"),
    controller.createGroupChat
);

router.get(
    "/",
    authenticate,
    validate(chatListQuerySchema, "query"),
    controller.getUserChats
);

router.get(
    "/:chatId",
    authenticate,
    validate(chatIdSchema, "params"),
    controller.getChatDetails
);

router.patch(
    "/:chatId",
    authenticate,
    validateGroupUpdate,
    controller.updateGroupName
);

export default router;
