import { ConsoleLogger, Inject, Injectable, Scope } from "@nestjs/common";
import { INQUIRER, REQUEST } from "@nestjs/core";
import * as microservices from "@nestjs/microservices";

@Injectable({ scope: Scope.REQUEST })
export class TracingLogger extends ConsoleLogger {
	constructor(
		@Inject(REQUEST)
		private readonly ctx: microservices.RequestContext<
			unknown,
			microservices.NatsContext
		>,
		@Inject(INQUIRER) host: object,
	) {
		const clsName = host?.constructor?.name;
		super(clsName);
	}

	protected formatContext(context: string): string {
		const traceId = this.ctx.getContext().getHeaders().get("traceId");
		return `[${traceId}]${super.formatContext(context)}`;
	}
}
