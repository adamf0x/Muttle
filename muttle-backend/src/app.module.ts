import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DayModule } from './day/day.module.js';
import { Day } from './day/day.entity.js';
import { User } from './user/user.entity.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';
import { ConfigModule } from '@nestjs/config'
import { PassportModule } from '@nestjs/passport';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { Breed } from './breed/breed.entity.js';
import { BreedModule } from './breed/breed.module.js';
import { RefreshToken } from './refreshToken/refresh-token.entity.js';
import { JwtRefreshGuard } from './auth/guards/jwt-refresh-guard.js';
import { UserDayPlayModule } from './UserDayPlay/userDayPlay.module.js';
import { UserDayPlay } from './UserDayPlay/userDayPlay.entity.js';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'muttle-backend',
    }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'muttle_db.sqlite',
      entities: [Day, User, Breed, RefreshToken, UserDayPlay],
      synchronize: true
    }),
    PassportModule.register( {defaultStrategy: 'jwt'} ),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
    DayModule,
    AuthModule,
    UserModule,
    BreedModule,
    UserDayPlayModule
  ],
  controllers: [AppController],
  providers: [AppService, JwtAuthGuard, JwtRefreshGuard, RolesGuard],
})
export class AppModule {}
