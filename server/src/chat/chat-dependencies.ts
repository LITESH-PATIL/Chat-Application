
import { prisma } from "../../../db/lib/client";

import { Repository } from "./chat-repository";
import { Service } from "./chat-service";
import { Controller } from "./chat-controller";

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new Controller(service);

export {
    repository,
    service,
    controller
};
