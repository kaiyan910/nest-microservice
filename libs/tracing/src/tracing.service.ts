import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";

@Injectable()
export class TracingService {
	generateTraceId() {
		return randomUUID();
	}
}
