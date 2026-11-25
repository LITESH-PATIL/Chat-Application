
import { Router } from "express";

import {
    controller,
    authenticate
} from "./auth-dependencies";

const router = Router();

router.post(
    "/signup",
    controller.signup.bind(controller)
);

router.post(
    "/signin",
    controller.signin.bind(controller)
);

router.get(
    "/me",
    authenticate,
    controller.me.bind(controller)
);

router.post(
    "/logout",
    controller.logout.bind(controller)
);

export default router;
