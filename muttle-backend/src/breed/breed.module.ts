import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Breed } from './breed.entity.js';
import { BreedService } from './breed.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Breed])], // Register the entity for this module
  providers: [BreedService],
  exports: [BreedService]
})
export class BreedModule {}