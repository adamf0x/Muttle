import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Breed } from '../breed/breed.entity.js';
import { UpdateBreedDto } from './dto/update-breed.dto.js';

@Injectable()
export class BreedService {
  constructor(
    @InjectRepository(Breed)
    private breedsRepository: Repository<Breed>,
  ) {}

  async getBreed(breedName: string): Promise<Breed | null>{
    return this.breedsRepository.createQueryBuilder().where(`breed.breedName IS '${breedName}'`).getOne();
  }
  
  async getAllBreedInfo(): Promise<Breed[]> {
    return this.breedsRepository.find();
  }

  async getBreeds(): Promise<Breed[] | null> {
    return this.breedsRepository.find();
  }

  async updateBreed(breedId: number, updateBreedDto: UpdateBreedDto) {
    const breed = await this.breedsRepository.preload({
      id: breedId,
      ...updateBreedDto
    });

    if (!breed) {
      throw new NotFoundException(`Breed with id ${breedId} not found`);
    }
    return this.breedsRepository.save(breed);
  }
}