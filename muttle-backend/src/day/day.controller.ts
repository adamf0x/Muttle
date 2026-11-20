import { Controller, Post, Body, Get, Delete, Request, UseGuards } from '@nestjs/common';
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

    @Public()
    @Get('/all-days')
    async findAll(): Promise<Day[]> {
        return this.dayService.findAll();
    }

    @Public()
    @Get('/find-one/:date') 
    async findOne(@Request() req: any): Promise<Day | null> {
        this.dayService.updateOne(req.params.date, "https://preview.redd.it/not-exactly-what-i-was-expecting-v0-oi5u9411ygzh1.jpeg?width=1080&crop=smart&auto=webp&s=fd5cac980aadbf5f0323f39aafdeef398b1b00ef", null)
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
        console.log("here")
        return this.dayService.createOne(body.imageUrl, body.breedNames);
    }

    @Roles([Role.ADMIN])
    @Delete('/delete')
    delete(@Body() id: number) {
        this.dayService.deleteOne(id);
    }
}
