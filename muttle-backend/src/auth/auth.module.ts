import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { UserModule } from '../user/user.module.js';
import { LocalStrategy } from './strategies/local.strategy.js';
import { JwtModule } from '@nestjs/jwt';
import { JwtAccessStrategy } from './strategies/jwt-access.strategy.js';
import { JwtRefreshtrategy } from './strategies/jwt-refresh-strategy.js';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '../refreshToken/refresh-token.entity.js';
import { User } from '../user/user.entity.js';
import { AuthController } from './auth.controller.js';

@Module({
  imports: [
    UserModule, 
    JwtModule.registerAsync({
      inject: [ConfigService], 
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_ACCESS_SECRET'),
        signOptions: { expiresIn: '15m' },
      })
    }),
    TypeOrmModule.forFeature([User, RefreshToken])
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtAccessStrategy, JwtRefreshtrategy],
  exports: [AuthService]
})
export class AuthModule {}

