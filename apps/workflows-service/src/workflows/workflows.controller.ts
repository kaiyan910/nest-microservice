import { CreateWorkflowDto, UpdateWorkflowDto } from "@app/workflows";
import {
	Body,
	Controller,
	Delete,
	Get,
	Logger,
	Param,
	Patch,
} from "@nestjs/common";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Inbox } from "../inbox/entities/inbox.entity";
import { WorkflowsService } from "./workflows.service";

@Controller("workflows")
export class WorkflowsController {
	private readonly logger = new Logger(WorkflowsController.name);

	constructor(
		private readonly workflowsService: WorkflowsService,
		@InjectRepository(Inbox)
		private readonly inboxRepository: Repository<Inbox>,
	) {}

	@EventPattern("workflows.create")
	async create(
		@Payload() createWorkflowDto: CreateWorkflowDto,
		@Ctx() context: RmqContext,
	) {
		this.logger.debug(
			`received new "workflows.create" event: ${JSON.stringify(createWorkflowDto)}`,
		);
		const message = context.getMessage();
		const inboxMessage = await this.inboxRepository.findOne({
			where: { messageId: message.properties.messageId },
		});
		if (!inboxMessage) {
			await this.inboxRepository.save({
				messageId: message.properties.messageId,
				pattern: context.getPattern(),
				payload: createWorkflowDto,
				status: "pending",
			});
		}
		const channel = context.getChannelRef();
		channel.ack(message);
	}

	@Get()
	findAll() {
		return this.workflowsService.findAll();
	}

	@Get(":id")
	findOne(@Param("id") id: string) {
		return this.workflowsService.findOne(+id);
	}

	@Patch(":id")
	update(
		@Param("id") id: string,
		@Body() updateWorkflowDto: UpdateWorkflowDto,
	) {
		return this.workflowsService.update(+id, updateWorkflowDto);
	}

	@Delete(":id")
	remove(@Param("id") id: string) {
		return this.workflowsService.remove(+id);
	}
}
