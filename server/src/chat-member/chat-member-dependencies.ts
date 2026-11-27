
import { prisma } from "../../../db/lib/client";
import { authMiddleware } from "../middleware/auth-middleware";
import { service as authService } from "../auth/auth-dependency";

import { Repository } from "./chat-member-repository";
import { Service } from "./chat-member-service";
import { Controller } from "./chat-member-controller";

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
