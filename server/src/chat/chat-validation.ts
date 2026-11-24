
import { z } from "zod";

const uuidSchema = z.string().uuid("Invalid UUID format");

export const createDirectChatSchema = z.object({
    userId: uuidSchema
});

export const createGroupChatSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Group name is required")
        .max(100, "Group name cannot exceed 100 characters"),

    memberIds: z.array(uuidSchema)
        .min(2, "A group must have at least 2 other members")
        .refine(
            (ids) => new Set(ids).size === ids.length,
            "Duplicate members are not allowed"
        )
});

export const chatIdSchema = z.object({
    chatId: uuidSchema
});

export const chatListQuerySchema = z.object({
    limit: z.coerce.number()
        .int()
        .min(1)
        .max(50)
        .default(20),

    cursor: uuidSchema.optional()
});

export const updateGroupChatSchema = z.object({
    chatId: uuidSchema,

    name: z.string()
        .trim()
        .min(1, "Group name is required")
        .max(100, "Group name cannot exceed 100 characters")
});
