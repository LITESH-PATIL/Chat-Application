import { prisma } from "../../../db/lib/client";

import { Repository } from "./auth-repository";
import { Service } from "./auth-service";
import { AuthController } from "./auth-controller";
import { authMiddleware } from "../middleware/auth-middleware";

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new AuthController(service);

const authenticate = authMiddleware(service);

export {
    repository,
    service,
    controller,
    authenticate
};
