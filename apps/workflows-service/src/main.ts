import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { WorkflowsServiceModule } from "./workflows-service.module";

async function bootstrap() {
	const app = await NestFactory.create(WorkflowsServiceModule);

	app.useGlobalPipes(new ValidationPipe());
	app.connectMicroservice<MicroserviceOptions>(
		{
			transport: Transport.RMQ,
			options: {
				urls: ["amqp://admin:admin@localhost:5672"],
				queue: "workflows-service",
				noAck: false,
			},
		},
		{ inheritAppConfig: true },
	);
	await app.startAllMicroservices();
	await app.listen(3001);
}
bootstrap();
