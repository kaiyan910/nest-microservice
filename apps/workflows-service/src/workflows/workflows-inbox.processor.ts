import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { EntityManager } from "typeorm";
import { Inbox } from "../inbox/entities/inbox.entity";
import { InboxService } from "../inbox/inbox.service";
import { Workflow } from "./entities/workflow.entity";

@Injectable()
export class WorkflowsInboxProcessor {
	private readonly logger = new Logger(WorkflowsInboxProcessor.name);

	constructor(private readonly inboxService: InboxService) {}
	// use @nestjs/bull instead
	// should LOCK the processing messages
	@Cron(CronExpression.EVERY_10_SECONDS)
	async process() {
		await this.inboxService.processInboxMessages(
			async (messages, manager) => {
				await Promise.all(
					messages.map(async (message) => {
						if (message.pattern === "workflows.create") {
							await this.createWorkflow(message, manager);
						}
					}),
				);
			},
			{
				take: 100,
			},
		);
	}

	async createWorkflow(message: Inbox, manager: EntityManager) {
		const workflowsRepository = manager.getRepository(Workflow);
		const workflow = workflowsRepository.create({
			...message.payload,
		});
		const created = await workflowsRepository.save(workflow);
		this.logger.debug(
			`Created workflow with id ${created.id} for building ${created.buildingId}`,
		);
		await manager.update(Inbox, message.id, { status: "processed" });
	}
}
