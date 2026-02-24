import { NatsClientProxy } from "@app/tracing/nats-client/nats-client.proxy";
import { TracingLogger } from "@app/tracing/tracing.logger";
import { Controller, Inject } from "@nestjs/common";
import { ClientProxy, EventPattern, Payload } from "@nestjs/microservices";
import { lastValueFrom } from "rxjs";
import { NOTIFICATIONS_SERVICE } from "./constants";

@Controller()
export class AlarmsServiceController {
	constructor(
		private messageBroker: NatsClientProxy,
		@Inject(NOTIFICATIONS_SERVICE)
		private notificationsService: ClientProxy,
		private readonly logger: TracingLogger,
	) {}

	@EventPattern("alarm.created")
	async create(@Payload() data: { name: string; buildingId: number }) {
		this.logger.debug(
			`received new "alarm.created" event: ${JSON.stringify(data)}`,
		);

		const alarmClassification = await lastValueFrom(
			this.messageBroker.send("alarm.classify", data),
		);
		this.logger.debug(
			`alarm ${data.name} classified as ${alarmClassification.category}`,
		);

		const notify$ = this.notificationsService.emit("notification.send", {
			alarm: data,
			category: alarmClassification.category,
		});
		await lastValueFrom(notify$);

		this.logger.debug(`Dispatched "notification.send" event`);
	}
}
