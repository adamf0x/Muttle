import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { User } from './user.entity.js'
import { TypeOrmModule } from '@nestjs/typeorm'
import { RefreshToken } from '../refreshToken/refresh-token.entity.js';
import { UserController } from './user.controller.js';
import { Day } from '../day/day.entity.js';
import { UserDayPlay } from '../UserDayPlay/userDayPlay.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, RefreshToken, Day, UserDayPlay])],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}