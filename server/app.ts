import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import router from "./src/auth/auth-routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1", router);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "API is working perfectly!"
    });
});

export default app;