
import { prisma } from "../../../db/lib/client";

import { Repository } from "./message-repository";
import { Service } from "./message-service";
import { Controller } from "./message-controller";

const repository = new Repository(prisma);

const service = new Service(repository);

const controller = new Controller(service);

export {
    repository,
    service,
    controller
};
