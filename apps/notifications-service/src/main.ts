import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { NotificationsServiceModule } from "./notifications-service.module";

async function bootstrap() {
	const app = await NestFactory.create(NotificationsServiceModule);
	app.useGlobalPipes(new ValidationPipe());
	app.connectMicroservice<MicroserviceOptions>(
		{
			transport: Transport.RMQ,
			options: {
				urls: ["amqp://admin:admin@localhost:5672"],
				queue: "notifications-service",
				noAck: false,
			},
		},
		{ inheritAppConfig: true },
	);
	await app.startAllMicroservices();
	await app.listen(process.env.port ?? 3005);
}
bootstrap();
