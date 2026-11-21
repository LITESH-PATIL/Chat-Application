import "dotenv/config";
import app from "./app";

import { connectRedis, disconnectRedis } from "../redis/redis-connection";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {

        await connectRedis();

        app.listen(PORT, () => {
            console.log(`🚀 Server is listening on Port ${PORT}`);
        });
    } catch (error) {
        console.error("❌ Server startup failed:", error);
        process.exit(1);
    }
};

const shutdown = async (signal: string) => {
    console.log(`\nStopping server due to ${signal}...`);
    try {
        await disconnectRedis();
        console.log("Redis disconnected cleanly.");
        process.exit(0);
    } catch (error) {
        console.error("Error during graceful shutdown:", error);
        process.exit(1);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
