import { TracingModule } from "@app/tracing";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ScheduleModule } from "@nestjs/schedule";
import { AlarmsGeneratorService } from "./alarms-generator.service";
import { ALARMS_SERVICE } from "./constants";

@Module({
	imports: [
		ScheduleModule.forRoot(),
		ClientsModule.register([
			{
				name: ALARMS_SERVICE,
				transport: Transport.NATS,
				options: {
					servers: ["nats://localhost:4222"],
					user: "nats",
					pass: "nats",
				},
			},
		]),
		TracingModule,
	],
	providers: [AlarmsGeneratorService],
})
export class AlarmsGeneratorModule {}
