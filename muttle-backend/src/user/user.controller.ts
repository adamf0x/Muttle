import { Controller, Post, Body, Get, Delete, Request, UseGuards } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { UserService } from './user.service.js';
import { GameDataDto } from '../UserDayPlay/dto/game-data-dto.dto.js';

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Get('/profile')
    async getProfile(@Request() req: any) {
        return this.userService.getProfileInfo(req.user.userId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Post('/update-scores') 
    async updateScores(@Request() req: any, @Body() gameData: GameDataDto) {
        return this.userService.updateScores(gameData, req.user.userId);
    }
    

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Get('/all-users')
    async getAllUsers(@Request() req: any) {
        return this.userService.findAll();
    }
}
