import { NestFactory } from "@nestjs/core";
import { AlarmsGeneratorModule } from "./alarms-generator.module";

async function bootstrap() {
	// we don't need to create a server here, we just need to create a context to generate alarms
	await NestFactory.createApplicationContext(AlarmsGeneratorModule);
}
bootstrap();
