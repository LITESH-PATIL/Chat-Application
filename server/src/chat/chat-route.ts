import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";

import { Repository } from "./chat-repository";
import { Service } from "./chat-service";
import { Controller } from "./chat-controller";

import {
    createDirectChatSchema,
    createGroupChatSchema,
    chatIdSchema,
    chatListQuerySchema,
    updateGroupChatSchema
} from "./chat-validation";

import { authMiddleware } from "../middleware/auth-middleware";
import { prisma } from "../../../db/lib/client";

const router = Router();

const repository = new Repository(prisma);
const service = new Service(repository);
const controller = new Controller(service);

function validate(schema: z.ZodType, source: "params" | "body" | "query") {
    return function (req: Request, res: Response, next: NextFunction) {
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

function validateGroupUpdate(req: Request, res: Response, next: NextFunction) {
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
    authMiddleware,
    validate(createDirectChatSchema, "params"),
    controller.createDirectChat
);

router.post(
    "/group",
    authMiddleware,
    validate(createGroupChatSchema, "body"),
    controller.createGroupChat
);

router.get(
    "/",
    authMiddleware,
    validate(chatListQuerySchema, "query"),
    controller.getUserChats
);

router.get(
    "/:chatId",
    authMiddleware,
    validate(chatIdSchema, "params"),
    controller.getChatDetails
);

router.patch(
    "/:chatId",
    authMiddleware,
    validateGroupUpdate,
    controller.updateGroupName
);

export default router;