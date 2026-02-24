import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { BuildingsModule } from "./buildings/buildings.module";
import { HealthModule } from "./health/health.module";
import { OutboxModule } from "./outbox/outbox.module";

@Module({
	imports: [
		ScheduleModule.forRoot(),
		TypeOrmModule.forRoot({
			type: "postgres",
			host: "localhost",
			port: 5432,
			username: "postgres",
			password: "postgres",
			database: "nest-ms-facility",
			synchronize: true,
			autoLoadEntities: true,
		}),
		BuildingsModule,
		HealthModule,
		OutboxModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
