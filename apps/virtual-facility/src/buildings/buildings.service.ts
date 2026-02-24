import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { WORKFLOWS_SERVICE } from "../constants";
import { Outbox } from "../outbox/entities/outbox.entity";
import { CreateBuildingDto } from "./dto/create-building.dto";
import { UpdateBuildingDto } from "./dto/update-building.dto";
import { Building } from "./entities/building.entity";

@Injectable()
export class BuildingsService {
	constructor(
		@InjectRepository(Building)
		private readonly buildingRepository: Repository<Building>,
		@Inject(WORKFLOWS_SERVICE)
		private readonly workflowsClient: ClientProxy,
		private readonly dataSource: DataSource,
	) {}

	async create(createBuildingDto: CreateBuildingDto) {
		const queryRunner = this.dataSource.createQueryRunner();
		await queryRunner.connect();
		await queryRunner.startTransaction();

		const buildingRepository = queryRunner.manager.getRepository(Building);
		const outboxRepository = queryRunner.manager.getRepository(Outbox);
		try {
			const building = buildingRepository.create({ ...createBuildingDto });
			const entity = await buildingRepository.save(building);
			await outboxRepository.save({
				type: "workflows.create",
				payload: {
					name: "My Workflow",
					buildingId: entity.id,
				},
				target: WORKFLOWS_SERVICE.description!,
			});
			await queryRunner.commitTransaction();
			return entity;
		} catch (error) {
			await queryRunner.rollbackTransaction();
			throw error;
		} finally {
			await queryRunner.release();
		}
	}

	findAll() {
		return this.buildingRepository.find();
	}

	async findOne(id: number): Promise<Building> {
		const building = await this.buildingRepository.findOneBy({ id });
		if (!building) {
			throw new NotFoundException("Building not found");
		}
		return building;
	}

	async update(id: number, updateBuildingDto: UpdateBuildingDto) {
		const building = await this.buildingRepository.preload({
			id: +id,
			...updateBuildingDto,
		});
		if (!building) {
			throw new NotFoundException("Building not found");
		}
		return this.buildingRepository.save(building);
	}

	async remove(id: number) {
		const building = await this.findOne(id);
		return this.buildingRepository.remove(building);
	}

	// async createWorkflow(buildingId: number) {
	// 	const createWorkflow = await lastValueFrom(
	// 		this.workflowsClient.send("workflows.create", {
	// 			name: "My Workflow",
	// 			buildingId,
	// 		} as CreateBuildingDto),
	// 	);
	// 	return createWorkflow;
	// }
}
