import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { AlarmsClassifierServiceModule } from "./alarms-classifier-service.module";

async function bootstrap() {
	const app = await NestFactory.create(AlarmsClassifierServiceModule);

	app.useGlobalPipes(new ValidationPipe());
	app.connectMicroservice<MicroserviceOptions>(
		{
			transport: Transport.NATS,
			options: {
				servers: ["nats://localhost:4222"],
				user: "nats",
				pass: "nats",
				queue: "alarms-classifier-service",
			},
		},
		{ inheritAppConfig: true },
	);
	await app.startAllMicroservices();
	await app.listen(process.env.port ?? 3003);
}
bootstrap();
