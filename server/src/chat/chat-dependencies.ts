
import { prisma } from "../../../db/lib/client";

import { Repository } from "./chat-repository";
import { Service } from "./chat-service";
import { Controller } from "./chat-controller";
import { service as authService } from "../auth/auth-dependency";
import { authMiddleware } from "../middleware/auth-middleware";

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new Controller(service);
const authenticate = authMiddleware(authService);


export {
    repository,
    service,
    controller,
    authenticate
};
