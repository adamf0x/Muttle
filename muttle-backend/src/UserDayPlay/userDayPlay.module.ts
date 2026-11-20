import { Module } from '@nestjs/common';
import { UserDayPlayService } from './userDayPlay.service.js';
import { TypeOrmModule } from '@nestjs/typeorm'
import { UserDayPlayController } from './userDayPlay.controller.js';
import { UserDayPlay } from './userDayPlay.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserDayPlay])], // Register the entity for this module
  controllers: [UserDayPlayController],
  providers: [UserDayPlayService],
  exports: [UserDayPlayService]
})
export class UserDayPlayModule {}