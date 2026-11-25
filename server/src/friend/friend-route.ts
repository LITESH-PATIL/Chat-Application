
import { Router } from "express";

import { controller } from "./friend-dependencies";

import { authenticate } from "../auth/auth-dependencies";

const router = Router();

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
