
import { z } from "zod";

export const sendFriendRequestSchema = z.object({
    userId: z.uuid()
});

export const friendRequestIdSchema = z.object({
    requestId: z.uuid()
});

export const friendRequestListSchema = z.object({
    limit: z.coerce.number().min(1).max(50).default(20),
    cursor: z.uuid().optional()
});
