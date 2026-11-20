import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Day } from './day.entity.js';
import { DayService } from './day.service.js';
import { DayController } from './day.controller.js';
import { Breed } from '../breed/breed.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Day, Breed])], // Register the entity for this module
  controllers: [DayController],
  providers: [DayService],
  exports: [DayService],
})
export class DayModule {}