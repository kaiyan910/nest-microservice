import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { MicroserviceOptions, Transport } from "@nestjs/microservices";
import { AlarmsServiceModule } from "./alarms-service.module";

async function bootstrap() {
	const app = await NestFactory.create(AlarmsServiceModule);
	app.useGlobalPipes(new ValidationPipe());
	app.connectMicroservice<MicroserviceOptions>(
		{
			transport: Transport.NATS,
			options: {
				servers: ["nats://localhost:4222"],
				user: "nats",
				pass: "nats",
				queue: "workflows-service",
			},
		},
		{ inheritAppConfig: true },
	);
	await app.startAllMicroservices();
	await app.listen(process.env.port ?? 3002);
}
bootstrap();
