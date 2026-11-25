
import { prisma } from "../../../db/lib/client";

import { Repository } from "./friend-repository";
import { Service } from "./friend-service";
import { Controller } from "./friend-controller";

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new Controller(service);

export {
    repository,
    service,
    controller
};
