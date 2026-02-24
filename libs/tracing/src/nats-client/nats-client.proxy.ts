import { Inject, Injectable, Scope } from "@nestjs/common";
import { REQUEST } from "@nestjs/core";
import * as microservices from "@nestjs/microservices";
import * as nats from "nats";
import { Observable } from "rxjs";
import { NATS_BROKER } from "./constants";

@Injectable({ scope: Scope.REQUEST })
export class NatsClientProxy {
	constructor(
		@Inject(NATS_BROKER)
		private readonly client: microservices.ClientProxy,
		@Inject(REQUEST)
		private readonly ctx: microservices.RequestContext<
			unknown,
			microservices.NatsContext
		>,
	) {}

	send<TResult = any, TInput = any>(
		pattern: string | symbol,
		dataOrRecord: TInput,
	): Observable<TResult> {
		return this.client.send(pattern, this.setTraceId(dataOrRecord));
	}

	emit<TResult = any, TInput = any>(
		pattern: string | symbol,
		dataOrRecord: TInput,
	): Observable<TResult> {
		return this.client.emit(pattern, this.setTraceId(dataOrRecord));
	}

	private setTraceId(dataOrRecord: any) {
		const headers = dataOrRecord?.headers ?? nats.headers();
		headers.set("traceId", this.ctx.getContext().getHeaders().get("traceId"));

		if (dataOrRecord instanceof microservices.NatsRecord) {
			return new microservices.NatsRecordBuilder(dataOrRecord.data)
				.setHeaders(headers)
				.build();
		}

		return new microservices.NatsRecordBuilder()
			.setData(dataOrRecord)
			.setHeaders(headers)
			.build();
	}
}
