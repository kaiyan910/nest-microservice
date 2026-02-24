import { CreateWorkflowDto, UpdateWorkflowDto } from "@app/workflows";
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Workflow } from "./entities/workflow.entity";

@Injectable()
export class WorkflowsService {
	constructor(
		@InjectRepository(Workflow)
		private workflowRepository: Repository<Workflow>,
	) {}

	async create(createWorkflowDto: CreateWorkflowDto) {
		const workflow = this.workflowRepository.create({ ...createWorkflowDto });
		const entity = await this.workflowRepository.save(workflow);
		return entity;
	}

	findAll() {
		return this.workflowRepository.find();
	}

	async findOne(id: number) {
		const workflow = await this.workflowRepository.findOneBy({ id });
		if (!workflow) {
			throw new NotFoundException(`Workflow ${id} not found`);
		}
		return workflow;
	}

	async update(id: number, updateWorkflowDto: UpdateWorkflowDto) {
		const workflow = await this.workflowRepository.preload({
			id: +id,
			...updateWorkflowDto,
		});
		if (!workflow) {
			throw new NotFoundException("Workflow not found");
		}
		return this.workflowRepository.save(workflow);
	}

	async remove(id: number) {
		const workflow = await this.findOne(id);
		return this.workflowRepository.remove(workflow);
	}
}
