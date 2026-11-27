import { z } from "zod";

const uuidSchema = z
    .uuid("Invalid UUID format");

const addMemberSchema = z.object({
    userId: uuidSchema
});

const chatIdParamSchema = z.object({
    chatId: uuidSchema
});

const memberParamsSchema = z.object({
    chatId: uuidSchema,
    userId: uuidSchema
});

const updateMemberRoleSchema = z.object({
    role: z.enum(["ADMIN", "MEMBER"], {
        message: "Role must be ADMIN or MEMBER"
    })
});

export {
    addMemberSchema,
    chatIdParamSchema,
    memberParamsSchema,
    updateMemberRoleSchema
};
