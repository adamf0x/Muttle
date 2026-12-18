import { Controller, Post, Body, Get, Delete, Request, UseGuards, Query, UseInterceptors, UploadedFile } from '@nestjs/common';
import { DayService } from './day.service.js'
import { Day } from './day.entity.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { unlink } from 'fs/promises';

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
        return this.dayService.findOne(date);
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
    @UseInterceptors(FileInterceptor('image', {
        storage: diskStorage({
            destination: './uploads/',
            filename: (request, file, cb) => {
                cb(null, Date.now().toString() + '.jpg');
            }
        }),
        limits: {
            fileSize: 10 * 1024 * 1024
        }
    }))
    async create(@Body() body: { breedNames: string[] }, @UploadedFile() image: Express.Multer.File) {
        if(body.breedNames.length === 0) {
            throw new Error("breeds cannot be empty")
        }
        if (!image) {
            throw new Error("image cannot be empty")
        }
        const existing = await this.dayService.checkDayExists(new Date());
        if (existing) {
            await unlink(image.path);
            throw new Error("day already exists for today")
        }
        return this.dayService.createOne(image, body.breedNames);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Post('/update')
    @UseInterceptors(FileInterceptor('image', {
        storage: diskStorage({
            destination: './uploads/',
            filename: (request, file, cb) => {
                cb(null, Date.now().toString() + '.jpg');
            }
        }),
        limits: {
            fileSize: 10 * 1024 * 1024
        }
    }))
    async update(@Body() body: { date: Date, breedNames: string[] | null }, @UploadedFile() image: Express.Multer.File) {
        return this.dayService.updateOne(body.date, image, body.breedNames);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Delete('/delete')
    delete(@Body() id: number) {
        this.dayService.deleteOne(id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles([Role.ADMIN])
    @Delete('/clean-up')
    cleanUp() {
        this.dayService.cleanUp();
    }
}
