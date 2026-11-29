
import { Router, type RequestHandler } from "express";

import { authenticate } from "../auth/auth-dependency";

import { controller } from "./message-dependencies";

import {
    chatIdParamSchema,
    messageIdParamSchema,
    sendMessageSchema,
    updateMessageSchema,
    getMessagesQuerySchema
} from "./message-validation";

const router = Router();

function validate(
    schema: {
        safeParse: (data: unknown) => {
            success: boolean;
            error?: {
                issues: unknown[];
            };
        };
    },
    source: "body" | "params" | "query"
): RequestHandler {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: result.error?.issues
            });

            return;
        }

        next();
    };
}

router.use(authenticate);

router.post(
    "/chats/:chatId/messages",
    validate(chatIdParamSchema, "params"),
    validate(sendMessageSchema, "body"),
    controller.sendMessage.bind(controller)
);

router.get(
    "/chats/:chatId/messages",
    validate(chatIdParamSchema, "params"),
    validate(getMessagesQuerySchema, "query"),
    controller.getMessages.bind(controller)
);

router.patch(
    "/messages/:messageId",
    validate(messageIdParamSchema, "params"),
    validate(updateMessageSchema, "body"),
    controller.updateMessage.bind(controller)
);

router.delete(
    "/messages/:messageId",
    validate(messageIdParamSchema, "params"),
    controller.deleteMessage.bind(controller)
);

export default router;
