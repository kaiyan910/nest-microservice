import { Controller, Get } from "@nestjs/common";
import {
	HealthCheck,
	HealthCheckService,
	TypeOrmHealthIndicator,
} from "@nestjs/terminus";

@Controller("health")
export class HealthController {
	constructor(
		private readonly healthCheckService: HealthCheckService,
		private readonly db: TypeOrmHealthIndicator,
	) {}

	@HealthCheck()
	@Get()
	isHealthy() {
		return this.healthCheckService.check([() => this.db.pingCheck("database")]);
	}
}
