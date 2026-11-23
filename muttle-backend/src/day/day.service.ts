import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Day } from './day.entity.js';
import { format } from 'date-fns'
import { Breed } from '../breed/breed.entity.js';

@Injectable()
export class DayService {
  constructor(
    @InjectRepository(Day)
    private daysRepository: Repository<Day>,
    @InjectRepository(Breed)
    private breedsRepository: Repository<Breed>,
  ) {}

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await this.daysRepository.findAndCount({
      skip: skip,
      take: limit,
      order: {date: "DESC"},
      relations: { breeds: true } 
    });
    return {
      data, 
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  findOne(date: Date): Promise<Day | null> {
    return this.daysRepository.findOne({ 
      where: {date}, 
      relations: { breeds: true } 
    })
  }

  findMostRecent(): Promise<Day | null> {
    return this.daysRepository.createQueryBuilder("day").leftJoinAndSelect("day.breeds", "breed").orderBy("day.date", "DESC").getOne();
  }

  findRandom(): Promise<Day | null> {
    return this.daysRepository.createQueryBuilder("day").leftJoinAndSelect("day.breeds", "breed").orderBy("RANDOM()").getOne();
  }

  async createOne(imageUrl: string, breedNames: string[]) {
    const day = await this.daysRepository.save({ date: format(new Date(), "yyyy-MM-dd"), mixBreedImageURL: imageUrl})
    const breeds = await Promise.all( 
      breedNames.map((breedName) => 
        this.breedsRepository.findOne({where: { breedName: breedName }})
      )
    );

    const breedIds = breeds.filter((breed) => breed !== null).map(breed => breed.id)

    if (breedIds.length > 0) {
      await this.daysRepository
      .createQueryBuilder()
      .relation(Day, "breeds")
      .of(day.id)
      .add(breedIds);
    }
    
    return day
  }

  async updateOne(date: Date, imageUrl: string | null = "", breedNames: string[] | null) {
    const day = await this.daysRepository.findOne({where: {date: date}});
    if (!day) {
      throw new NotFoundException("Day not found.");
    }

    if (breedNames) {
      await this.daysRepository.manager.transaction(async (manager) => {
        await manager.createQueryBuilder()
        .relation(Day, "breeds")
        .of(day.id)
        .remove([])
      
        await manager.createQueryBuilder()
        .relation(Day, "breeds")
        .of(day.id)
        .add(breedNames)
      })
    }

    if (imageUrl) {
      await this.daysRepository.update(day.id, { mixBreedImageURL: imageUrl })
    }

  }

  deleteOne(id: number) {
    this.daysRepository.delete(id);
  }
}