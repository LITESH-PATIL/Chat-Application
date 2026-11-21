
import redis from "../redis";

const SESSION_PREFIX = "session:";

export const storeSession = async (
    hashToken: string,
    userId: string,
    expiresAt: Date
) => {
    const ttl = Math.ceil(
        (expiresAt.getTime() - Date.now()) / 1000
    );

    if (ttl <= 0) {
        throw new Error("Cannot store an expired session");
    }

    await redis.set(
        `${SESSION_PREFIX}${hashToken}`,
        userId,
        {
            EX: ttl,
        }
    );
};

export const getSession = async (
    hashToken: string
) => {
    return await redis.get(
        `${SESSION_PREFIX}${hashToken}`
    );
};

export const deleteSession = async (
    hashToken: string
) => {
    await redis.del(
        `${SESSION_PREFIX}${hashToken}`
    );
};
