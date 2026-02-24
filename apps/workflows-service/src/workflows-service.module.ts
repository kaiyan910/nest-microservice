import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HealthModule } from "./health/health.module";
import { InboxModule } from "./inbox/inbox.module";
import { WorkflowsModule } from "./workflows/workflows.module";
import { WorkflowsServiceController } from "./workflows-service.controller";
import { WorkflowsServiceService } from "./workflows-service.service";

@Module({
	imports: [
		ScheduleModule.forRoot(),
		TypeOrmModule.forRoot({
			type: "postgres",
			host: "localhost",
			port: 5432,
			username: "postgres",
			password: "postgres",
			database: "nest-ms-workflows",
			synchronize: true,
			autoLoadEntities: true,
		}),
		WorkflowsModule,
		HealthModule,
		InboxModule,
	],
	controllers: [WorkflowsServiceController],
	providers: [WorkflowsServiceService],
})
export class WorkflowsServiceModule {}
