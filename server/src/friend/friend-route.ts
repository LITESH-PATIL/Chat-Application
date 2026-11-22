
import { Router } from "express";

import { Repository } from "./friend-repository";
import { Service } from "./friend-service";
import { Controller } from "./friend-controller";

import { Repository as AuthRepository } from "../auth/auth-repository";
import { Service as AuthService } from "../auth/auth-service";

import { authMiddleware } from "../middleware/auth-middleware";

import { prisma } from "../../../db/lib/client";

const router = Router();

// Friend dependencies
const repository = new Repository(prisma);
const service = new Service(repository);
const controller = new Controller(service);

// Authentication dependencies
const authRepository = new AuthRepository(prisma);
const authService = new AuthService(authRepository);

const authenticate = authMiddleware(authService);

// Send friend request
router.post(
    "/requests/:userId",
    authenticate,
    controller.sendRequest
);

// Accept friend request
router.patch(
    "/requests/:requestId/accept",
    authenticate,
    controller.acceptRequest
);

// Reject friend request
router.patch(
    "/requests/:requestId/reject",
    authenticate,
    controller.rejectRequest
);

// Cancel friend request
router.patch(
    "/requests/:requestId/cancel",
    authenticate,
    controller.cancelRequest
);

// Get incoming requests
router.get(
    "/requests/received",
    authenticate,
    controller.getIncomingRequests
);

// Get outgoing requests
router.get(
    "/requests/sent",
    authenticate,
    controller.getOutgoingRequests
);

// Get friends
router.get(
    "/",
    authenticate,
    controller.getFriends
);

export default router;
