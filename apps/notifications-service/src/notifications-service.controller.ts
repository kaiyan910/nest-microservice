import { Controller, Logger } from "@nestjs/common";
import { Ctx, EventPattern, Payload, RmqContext } from "@nestjs/microservices";

@Controller()
export class NotificationsServiceController {
	private readonly logger = new Logger(NotificationsServiceController.name);

	@EventPattern("notification.send")
	sendNotification(@Payload() data: unknown, @Ctx() context: RmqContext) {
		this.logger.debug(
			`received new "notification.send" event: ${JSON.stringify(data)}`,
		);

		const channel = context.getChannelRef();
		const originalMessage = context.getMessage();

		// check if message was already redelivered to avoid entering an infinite loop
		if (originalMessage.fields.redelivered) {
			// if so, acknowledge the message and discard it
			return channel.ack(originalMessage);
		}

		// otherwise, reject the message and requeue it - just for the sake of this demo
		channel.nack(originalMessage);
	}
}
