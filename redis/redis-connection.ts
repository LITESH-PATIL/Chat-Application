
import redis from "./redis";

export const connectRedis = async () => {
    if (redis.isOpen) {
        return;
    }

    await redis.connect();

    console.log("Redis connected successfully");
};

export const disconnectRedis = async () => {
    if (!redis.isOpen) {
        return;
    }

    await redis.quit();

    console.log("Redis disconnected");
};
