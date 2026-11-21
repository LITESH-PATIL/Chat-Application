
import { Router } from "express";

import { Repository } from "./auth-repository";
import { Service } from "./auth-service";
import { AuthController } from "./auth-controller";

import { authMiddleware } from "../middleware/auth-middleware";

import { prisma } from "../../../db/lib/client";

const router = Router();

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new AuthController(service);


router.post("/signup", controller.signup.bind(controller));

router.post("/signin", controller.signin.bind(controller));

router.get(
    "/me",
    authMiddleware(service),
    controller.me.bind(controller)
);

router.post("/logout", controller.logout.bind(controller));

export default router;
