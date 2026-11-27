
import { Router, type RequestHandler } from "express";

import {
    controller,
    authenticate
} from "./chat-member-dependencies";

import {
    addMemberSchema,
    chatIdParamSchema,
    memberParamsSchema,
    updateMemberRoleSchema
} from "./chat-member-validations";

const router = Router();

const validate = (
    schema: {
        safeParse: (data: unknown) => {
            success: boolean;
            error?: { issues: unknown[] };
        };
    },
    source: "body" | "params"
): RequestHandler => {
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
};

router.use(authenticate);

router.post(
    "/:chatId/members",
    validate(chatIdParamSchema, "params"),
    validate(addMemberSchema, "body"),
    controller.addMember
);

router.get(
    "/:chatId/members",
    validate(chatIdParamSchema, "params"),
    controller.getMembers
);

router.delete(
    "/:chatId/members/leave",
    validate(chatIdParamSchema, "params"),
    controller.leaveGroup
);

router.patch(
    "/:chatId/members/:userId/role",
    validate(memberParamsSchema, "params"),
    validate(updateMemberRoleSchema, "body"),
    controller.updateMemberRole
);

router.delete(
    "/:chatId/members/:userId",
    validate(memberParamsSchema, "params"),
    controller.removeMember
);

export default router;
