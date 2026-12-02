import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import authRoute from "./src/auth/auth-routes";
import friendRoute from "./src/friend/friend-route"
import chatRoute from "./src/chat/chat-route"
import { errorMiddleware } from "./src/middleware/error-middleware";
import chatMemberRoute from "./src/chat-member/chat-member-route";
import messageRoute from "./src/message/message-route";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/friends", friendRoute);
app.use("/api/v1/chats", chatRoute);
app.use("/api/v1/chats", chatMemberRoute);
app.use("/api/v1/messages", messageRoute);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "API is working perfectly!"
    });
});
app.use(errorMiddleware);

export default app;