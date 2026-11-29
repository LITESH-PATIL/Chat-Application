
import { z } from "zod";

const uuidSchema = z
    .string()
    .uuid("Invalid UUID format");

const chatIdParamSchema = z.object({
    chatId: uuidSchema
});

const messageIdParamSchema = z.object({
    messageId: uuidSchema
});

const sendMessageSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, "Message cannot be empty")
        .max(10000, "Message cannot exceed 10000 characters")
});

const updateMessageSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, "Message cannot be empty")
        .max(10000, "Message cannot exceed 10000 characters")
});

const getMessagesQuerySchema = z.object({
    cursor: uuidSchema.optional(),

    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .default(20)
});

export {
    chatIdParamSchema,
    messageIdParamSchema,
    sendMessageSchema,
    updateMessageSchema,
    getMessagesQuerySchema
};
