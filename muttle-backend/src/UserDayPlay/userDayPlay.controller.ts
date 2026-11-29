import { Body, Controller, Get, Post, Query, Req, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { UserDayPlayService } from "./userDayPlay.service.js";
import { Role } from "../auth/role.enum.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { GameDataDto } from "./dto/game-data-dto.dto.js";


@Controller('plays')
export class UserDayPlayController {
    constructor(
        private readonly userDayPlayService: UserDayPlayService
    ){}
    

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Post('/guess')
    async makeGuess(@Req() req: any, @Body() gameData: GameDataDto){
        return this.userDayPlayService.makeGuess(req.user.userId, gameData)
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN, Role.USER])
    @Get('/find-one')
    async findOnePlay(@Req() req: any, @Query('dayId') dayId: number, @Query('userId') userId: number) {
        if (req.user.role === Role.USER) {
            return this.userDayPlayService.findOne(req.user.userId, dayId)
        } else {
            if (userId != null) {
                return this.userDayPlayService.findOne(userId, dayId)
            } else {
                return this.userDayPlayService.findOne(req.user.userId, dayId)
            }
        }
    }


    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Get('/all-plays')
    async getAllPlays(@Req() req: any){
        return this.userDayPlayService.findAll();
    }
 }