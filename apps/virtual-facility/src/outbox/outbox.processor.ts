import { Inject, Injectable, Logger } from "@nestjs/common";
import { ClientProxy, RmqRecord } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { lastValueFrom } from "rxjs";
import { Repository } from "typeorm";
import { WORKFLOWS_SERVICE } from "../constants";
import { Outbox } from "./entities/outbox.entity";
import { OutboxService } from "./outbox.service";

@Injectable()
export class OutboxProcessor {
	private readonly logger = new Logger(OutboxProcessor.name);
	constructor(
		private readonly outboxService: OutboxService,
		@Inject(WORKFLOWS_SERVICE)
		private readonly workflowsClient: ClientProxy,
		@InjectRepository(Outbox)
		private readonly outboxRepository: Repository<Outbox>,
	) {}

	// use @nestjs/bull instead
	// @Cron(CronExpression.EVERY_10_SECONDS)
	async process() {
		const messages = await this.outboxService.getUnprocessedMessages({
			target: WORKFLOWS_SERVICE.description!,
			take: 100,
		});
		this.logger.debug(`Processing ${messages.length} outbox messages`);
		await Promise.all(
			messages.map(async (message) => {
				await this.dispatchWorkflowEvent(message);
				await this.outboxRepository.remove(message);
			}),
		);
	}

	async dispatchWorkflowEvent(outbox: Outbox) {
		const rmqRecord = new RmqRecord(outbox.payload, {
			messageId: `${outbox.id}`,
		});
		await lastValueFrom(this.workflowsClient.emit(outbox.type, rmqRecord));
	}
}
