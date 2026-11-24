
import { Router } from "express";

import { Repository } from "./friend-repository";
import { Service } from "./friend-service";
import { Controller } from "./friend-controller";

import { Repository as AuthRepository } from "../auth/auth-repository";
import { Service as AuthService } from "../auth/auth-service";

import { authMiddleware } from "../middleware/auth-middleware";

import { prisma } from "../../../db/lib/client";

const router = Router();

const repository = new Repository(prisma);
const service = new Service(repository);
const controller = new Controller(service);

const authRepository = new AuthRepository(prisma);
const authService = new AuthService(authRepository);

const authenticate = authMiddleware(authService);

router.post(
    "/requests/:userId",
    authenticate,
    controller.sendRequest.bind(controller)
);

router.patch(
    "/requests/:requestId/accept",
    authenticate,
    controller.acceptRequest.bind(controller)
);

router.patch(
    "/requests/:requestId/reject",
    authenticate,
    controller.rejectRequest.bind(controller)
);

router.patch(
    "/requests/:requestId/cancel",
    authenticate,
    controller.cancelRequest.bind(controller)
);
router.get(
    "/requests/received",
    authenticate,
    controller.getIncomingRequests.bind(controller)
);

router.get(
    "/requests/sent",
    authenticate,
    controller.getOutgoingRequests.bind(controller)
);

router.get(
    "/",
    authenticate,
    controller.getFriends.bind(controller)
);

export default router;
