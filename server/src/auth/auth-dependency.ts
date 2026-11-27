

import { prisma } from "../../../db/lib/client";
import { authMiddleware } from "../middleware/auth-middleware";

import { Repository } from "./auth-repository";
import { Service } from "./auth-service";
import { Controller } from "./auth-controller";



const repository = new Repository(prisma);
const service = new Service(repository);
const controller = new Controller(service);
const authenticate = authMiddleware(service);


export {
    repository,
    controller,
    service,
    authenticate
}



