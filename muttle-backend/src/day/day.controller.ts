import { Controller, Post, Body, Get, Delete, Request, UseGuards, Query } from '@nestjs/common';
import { DayService } from './day.service.js'
import { Day } from './day.entity.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/role.enum.js';

@Controller('days')
export class DayController {
    constructor(private readonly dayService: DayService) {}

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Get('/all-days')
    async findAll(@Request() req: any, @Query('page') page: number) {
        return this.dayService.findAll(page);
    }

    @Public()
    @Get('/find-one') 
    async findOne(@Request() req: any, @Query('date') date: Date): Promise<Day | null> {
        return this.dayService.findOne(req.params.date)
    }

    @Public()
    @Get('/most-recent')
    async findMostRecent(@Request() req: any) : Promise<Day | null> {
        return this.dayService.findMostRecent()
    }

    @Public()
    @Get('/random')
    async findRandom(@Request() req: any) : Promise<Day | null> {
        return this.dayService.findRandom()
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Post('/create')
    create(@Body() body: { imageUrl: string, breedNames: string[] }) {
    if(body.breedNames.length === 0) {
        throw new Error("breeds cannot be empty")
    }
        return this.dayService.createOne(body.imageUrl, body.breedNames);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Post('/update')
    update(@Body() body: { date: Date, imageUrl: string | null, breedNames: string[] | null }) {
        return this.dayService.updateOne(body.date, body.imageUrl, body.breedNames);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Delete('/delete')
    delete(@Body() id: number) {
        this.dayService.deleteOne(id);
    }
}
