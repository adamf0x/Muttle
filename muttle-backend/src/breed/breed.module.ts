import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Breed } from './breed.entity.js';
import { BreedService } from './breed.service.js';
import { BreedController } from './breed.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Breed])], // Register the entity for this module
  providers: [BreedService],
  controllers: [BreedController],
  exports: [BreedService]
})
export class BreedModule {}