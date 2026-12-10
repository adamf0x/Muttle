import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Day } from './day.entity.js';
import { format } from 'date-fns'
import { Breed } from '../breed/breed.entity.js';
import { unlink } from 'fs/promises';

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

  async findOne(date: Date): Promise<Day | null> {
    const day = await this.daysRepository.findOne({ 
      where: {date}, 
      relations: { breeds: true } 
    })
    if (!day) {
      throw new Error("Day not found.");
    }

    const result = {
      ...day,
      mixBreedImagePath: day.mixBreedImagePath.replace(/\\/g, '/')
    }
    return result;
  }

  async checkDayExists(date: Date): Promise<boolean> {
    const day = await this.daysRepository.findOne({ where: { date } });
    return !!day;
  }

  async findMostRecent(): Promise<Day | null> {

    const day = await this.daysRepository.createQueryBuilder("day").leftJoinAndSelect("day.breeds", "breed").orderBy("day.date", "DESC").getOne();
    if (!day) {
      throw new Error("No days found.");
    }
    return {
      ...day,
      mixBreedImagePath: day.mixBreedImagePath.replace(/\\/g, '/'),
    }
  }

  findRandom(): Promise<Day | null> {
    return this.daysRepository.createQueryBuilder("day").leftJoinAndSelect("day.breeds", "breed").orderBy("RANDOM()").getOne();
  }

  async createOne(image: any, breedNames: string[]) {
    const safePath = `uploads/${image.filename}`;
    const day = await this.daysRepository.save({ date: format(new Date(), "yyyy-MM-dd"), mixBreedImagePath: safePath })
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

  async updateOne(date: Date, image: any | null = null, breedNames: string[] | null) {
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

    if (image) {
      await unlink(day.mixBreedImagePath);
      await this.daysRepository.update(day.id, { mixBreedImagePath: image.path })
    }

  }

  async deleteOne(id: number) {
    const day = await this.daysRepository.findOne({where: {id: id}});
    if (!day) {
      throw new NotFoundException("Day not found.");
    }
    await unlink(day.mixBreedImagePath);
    await this.daysRepository.delete(id);
    return { message: "Day deleted successfully." };
  }
}